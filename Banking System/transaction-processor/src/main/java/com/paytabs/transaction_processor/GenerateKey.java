package com.paytabs.transaction_processor;

import java.util.Base64;

import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;

public class GenerateKey {

    public static void main(String[] args) throws Exception {

        KeyGenerator generator = KeyGenerator.getInstance("AES");
        generator.init(256);

        SecretKey key = generator.generateKey();

        String encodedKey = Base64.getEncoder()
                .encodeToString(key.getEncoded());

        System.out.println("Generated AES Key: " + encodedKey);
    }
}