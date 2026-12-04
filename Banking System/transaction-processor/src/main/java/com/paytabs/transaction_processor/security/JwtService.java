package com.paytabs.transaction_processor.security;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;
import java.util.Optional;

import javax.crypto.SecretKey;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

@Service
public class JwtService {

    private static final String CLAIM_USERNAME = "username";
    private static final String CLAIM_ROLE = "role";
    private static final String CLAIM_CUSTOMER_ID = "customerId";
    private static final int MIN_SECRET_BYTES = 32;

    private final SecretKey signingKey;
    private final long expirationMs;

    public JwtService(
            @Value("${app.jwt.secret}") String secret,
            @Value("${app.jwt.expiration-ms:3600000}") long expirationMs) {

        if (secret == null || secret.isBlank()) {
            throw new IllegalArgumentException("JWT secret must be configured");
        }
        if (expirationMs <= 0) {
            throw new IllegalArgumentException("JWT expiration must be positive");
        }

        this.signingKey = Keys.hmacShaKeyFor(resolveSecretBytes(secret));
        this.expirationMs = expirationMs;
    }

    public String generateToken(AuthenticatedUser user) {
        Instant now = Instant.now();

        JwtBuilder builder = Jwts.builder()
                .subject(user.getUsername())
                .claim(CLAIM_USERNAME, user.getUsername())
                .claim(CLAIM_ROLE, user.getRole().name())
                .issuedAt(Date.from(now))
                .expiration(Date.from(now.plusMillis(expirationMs)))
                .signWith(signingKey);

        if (user.getCustomerId() != null && !user.getCustomerId().isBlank()) {
            builder.claim(CLAIM_CUSTOMER_ID, user.getCustomerId());
        }

        return builder.compact();
    }

    public Optional<AuthenticatedUser> extractAuthenticatedUser(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(signingKey)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();

            String username = claims.get(CLAIM_USERNAME, String.class);
            if (username == null || username.isBlank()) {
                username = claims.getSubject();
            }

            String roleValue = claims.get(CLAIM_ROLE, String.class);
            if (username == null || username.isBlank() || roleValue == null || roleValue.isBlank()) {
                return Optional.empty();
            }

            Role role = Role.valueOf(roleValue);
            String customerId = null;

            if (role == Role.CUSTOMER) {
                customerId = claims.get(CLAIM_CUSTOMER_ID, String.class);
                if (customerId == null || customerId.isBlank()) {
                    return Optional.empty();
                }
            }

            return Optional.of(AuthenticatedUser.forJwt(username, role, customerId));
        } catch (JwtException | IllegalArgumentException ex) {
            return Optional.empty();
        }
    }

    private byte[] resolveSecretBytes(String secret) {
        try {
            byte[] decoded = Base64.getDecoder().decode(secret);
            if (decoded.length >= MIN_SECRET_BYTES) {
                return decoded;
            }
        } catch (IllegalArgumentException ignored) {
            // Fall back to raw UTF-8 secret bytes below
        }

        byte[] utf8Bytes = secret.getBytes(StandardCharsets.UTF_8);
        if (utf8Bytes.length < MIN_SECRET_BYTES) {
            throw new IllegalArgumentException(
                    "JWT secret must be at least 256 bits (32 bytes)"
            );
        }
        return utf8Bytes;
    }
}
