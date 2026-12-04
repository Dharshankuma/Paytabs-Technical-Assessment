package com.paytabs.transaction_processor.security;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final Map<String, AuthenticatedUser> users;

    public CustomUserDetailsService(
            PasswordEncoder passwordEncoder,
            @Value("${app.auth.admin.username}") String adminUsername,
            @Value("${app.auth.admin.password}") String adminPassword,
            @Value("${app.auth.customer.username}") String customerUsername,
            @Value("${app.auth.customer.password}") String customerPassword,
            @Value("${app.auth.customer.customer-id}") String customerId) {

        validateConfiguredValue(adminUsername, "Admin username");
        validateConfiguredValue(adminPassword, "Admin password");
        validateConfiguredValue(customerUsername, "Customer username");
        validateConfiguredValue(customerPassword, "Customer password");
        validateConfiguredValue(customerId, "Customer ID");

        AuthenticatedUser adminUser = new AuthenticatedUser(
                adminUsername,
                passwordEncoder.encode(adminPassword),
                Role.SUPER_ADMIN,
                null
        );

        AuthenticatedUser customerUser = new AuthenticatedUser(
                customerUsername,
                passwordEncoder.encode(customerPassword),
                Role.CUSTOMER,
                customerId
        );

        this.users = Map.of(
                adminUsername, adminUser,
                customerUsername, customerUser
        );
    }

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        AuthenticatedUser user = users.get(username);
        if (user == null) {
            throw new UsernameNotFoundException("Invalid username or password");
        }
        return user;
    }

    private void validateConfiguredValue(String value, String label) {
        if (value == null || value.isBlank()) {
            throw new IllegalArgumentException(label + " must be configured");
        }
    }
}
