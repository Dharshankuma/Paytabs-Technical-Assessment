package com.paytabs.transaction_processor.security;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

import org.springframework.stereotype.Service;



@Service
public class PinHashService {

    public String hashPin(String pin) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");

            byte[] hash = digest.digest(
                    pin.getBytes(StandardCharsets.UTF_8)
            );

            return HexFormat.of().formatHex(hash);

        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException(
                    "SHA-256 algorithm is unavailable", ex
            );
        }
    }

    public boolean verifyPin(String inputPin, String storedHash) {

        String inputHash = hashPin(inputPin);

        return MessageDigest.isEqual(
                HexFormat.of().parseHex(inputHash),
                HexFormat.of().parseHex(storedHash)
        );
    }
}

