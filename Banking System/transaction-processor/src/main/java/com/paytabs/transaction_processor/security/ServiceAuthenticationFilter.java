package com.paytabs.transaction_processor.security;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class ServiceAuthenticationFilter extends OncePerRequestFilter {

    private static final String SERVICE_PRINCIPAL = "system-1-router";
    private static final String SERVICE_ROLE = "ROLE_SERVICE";

    private final String headerName;
    private final byte[] expectedSecretBytes;

    public ServiceAuthenticationFilter(
            @Value("${app.service-auth.header-name:X-Service-Secret}") String headerName,
            @Value("${app.service-auth.secret}") String serviceSecret) {

        if (headerName == null || headerName.isBlank()) {
            throw new IllegalArgumentException("Service auth header name must be configured");
        }
        if (serviceSecret == null || serviceSecret.isBlank()) {
            throw new IllegalArgumentException("Service auth secret must be configured");
        }

        this.headerName = headerName;
        this.expectedSecretBytes = serviceSecret.getBytes(StandardCharsets.UTF_8);
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain) throws ServletException, IOException {

        String providedSecret = request.getHeader(headerName);

        if (providedSecret != null && !providedSecret.isBlank()) {
            byte[] providedBytes = providedSecret.getBytes(StandardCharsets.UTF_8);
            if (MessageDigest.isEqual(providedBytes, expectedSecretBytes)) {
                UsernamePasswordAuthenticationToken authentication =
                        new UsernamePasswordAuthenticationToken(
                                SERVICE_PRINCIPAL,
                                null,
                                List.of(new SimpleGrantedAuthority(SERVICE_ROLE))
                        );
                authentication.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request)
                );
                SecurityContextHolder.getContext().setAuthentication(authentication);
            }
        }

        filterChain.doFilter(request, response);
    }
}
