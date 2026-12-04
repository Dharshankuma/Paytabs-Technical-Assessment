package com.paytabs.transaction_processor;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.hamcrest.Matchers.nullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.UUID;

import javax.crypto.SecretKey;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import com.paytabs.transaction_processor.entity.Card;
import com.paytabs.transaction_processor.entity.Transaction;
import com.paytabs.transaction_processor.repository.CardRepository;
import com.paytabs.transaction_processor.repository.TransactionRepository;
import com.paytabs.transaction_processor.security.CardEncryptionService;
import com.paytabs.transaction_processor.security.CardNumberHashService;
import com.paytabs.transaction_processor.security.PinHashService;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class SecurityAndAuthIntegrationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private CardRepository cardRepository;

    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private CardNumberHashService cardNumberHashService;

    @Autowired
    private CardEncryptionService cardEncryptionService;

    @Autowired
    private PinHashService pinHashService;

    @Value("${app.auth.admin.password}")
    private String adminPassword;

    @Value("${app.auth.customer.password}")
    private String customerPassword;

    @Value("${app.jwt.secret}")
    private String jwtSecret;

    @Value("${app.service-auth.header-name}")
    private String serviceAuthHeader;

    @Value("${app.service-auth.secret}")
    private String serviceAuthSecret;

    @BeforeEach
    void setUp() {
        transactionRepository.deleteAll();

        // Reset demo card balance to 10000.00 and ensure a second customer exists
        String demoCardHash = cardNumberHashService.hashCardNumber("4111111111111111");
        Card demoCard = cardRepository.findByCardNumberHash(demoCardHash).orElseThrow();
        demoCard.setBalance(new BigDecimal("10000.00"));
        demoCard.setActive(true);
        cardRepository.save(demoCard);

        String otherCardNumber = "4222222222222222";
        String otherCardHash = cardNumberHashService.hashCardNumber(otherCardNumber);
        if (cardRepository.findByCardNumberHash(otherCardHash).isEmpty()) {
            Card otherCard = new Card();
            otherCard.setCardNumberHash(otherCardHash);
            otherCard.setEncryptedCardNumber(cardEncryptionService.encrypt(otherCardNumber));
            otherCard.setPinHash(pinHashService.hashPin("5678"));
            otherCard.setBalance(new BigDecimal("50000.00"));
            otherCard.setCustomerId("customer-002");
            otherCard.setActive(true);
            cardRepository.save(otherCard);
        }

        Transaction tx1 = new Transaction();
        tx1.setTransactionReference("tx-cust-001-" + UUID.randomUUID());
        tx1.setCustomerId("customer-001");
        tx1.setTransactionType("topup");
        tx1.setAmount(new BigDecimal("250.00"));
        tx1.setStatus("SUCCESS");
        tx1.setMessage("Transaction completed successfully");
        transactionRepository.save(tx1);

        Transaction tx2 = new Transaction();
        tx2.setTransactionReference("tx-cust-002-" + UUID.randomUUID());
        tx2.setCustomerId("customer-002");
        tx2.setTransactionType("withdraw");
        tx2.setAmount(new BigDecimal("999.00"));
        tx2.setStatus("SUCCESS");
        tx2.setMessage("Transaction completed successfully");
        transactionRepository.save(tx2);
    }

    @Test
    void adminLoginSucceedsWithExpectedResponseAndClaims() throws Exception {
        String body = """
                {
                  "username": "admin",
                  "password": "%s"
                }
                """.formatted(adminPassword);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", notNullValue()))
                .andExpect(jsonPath("$.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.username", is("admin")))
                .andExpect(jsonPath("$.role", is("SUPER_ADMIN")))
                .andExpect(jsonPath("$.customerId").doesNotExist())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = json.get("accessToken").asString();

        Claims claims = parseClaims(token);
        assertEquals("admin", claims.get("username", String.class));
        assertEquals("SUPER_ADMIN", claims.get("role", String.class));
        assertNull(claims.get("customerId", String.class));
    }

    @Test
    void customerLoginSucceedsWithExpectedResponseAndClaims() throws Exception {
        String body = """
                {
                  "username": "customer1",
                  "password": "%s"
                }
                """.formatted(customerPassword);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.accessToken", notNullValue()))
                .andExpect(jsonPath("$.tokenType", is("Bearer")))
                .andExpect(jsonPath("$.username", is("customer1")))
                .andExpect(jsonPath("$.role", is("CUSTOMER")))
                .andExpect(jsonPath("$.customerId", is("customer-001")))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        String token = json.get("accessToken").asString();

        Claims claims = parseClaims(token);
        assertEquals("customer1", claims.get("username", String.class));
        assertEquals("CUSTOMER", claims.get("role", String.class));
        assertEquals("customer-001", claims.get("customerId", String.class));
    }

    @Test
    void invalidCredentialsReturnUnauthorized() throws Exception {
        String wrongPasswordBody = """
                {
                  "username": "admin",
                  "password": "wrong-password"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(wrongPasswordBody))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));

        String unknownUserBody = """
                {
                  "username": "unknown-user",
                  "password": "any-password"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(unknownUserBody))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));
    }

    @Test
    void protectedApisWithoutJwtOrWithInvalidJwtReturnUnauthorized() throws Exception {
        mockMvc.perform(get("/api/admin/transactions"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));

        mockMvc.perform(get("/api/customer/balance"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));

        mockMvc.perform(get("/api/customer/transactions"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));

        mockMvc.perform(get("/api/customer/balance")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer invalid.jwt.token"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.status", is(401)));
    }

    @Test
    void customerTokenCannotAccessAdminEndpoint() throws Exception {
        String customerToken = loginAndGetToken("customer1", customerPassword);

        mockMvc.perform(get("/api/admin/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)));
    }

    @Test
    void adminTokenCannotAccessCustomerEndpoints() throws Exception {
        String adminToken = loginAndGetToken("admin", adminPassword);

        mockMvc.perform(get("/api/customer/balance")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)));

        mockMvc.perform(get("/api/customer/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status", is(403)));
    }

    @Test
    void adminCanViewAllTransactionsAndNoSensitiveFieldsExposed() throws Exception {
        String adminToken = loginAndGetToken("admin", adminPassword);

        mockMvc.perform(get("/api/admin/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(content().string(not(containsString("pinHash"))))
                .andExpect(content().string(not(containsString("encryptedCardNumber"))))
                .andExpect(content().string(not(containsString("cardNumberHash"))));
    }

    @Test
    void customerCanOnlyViewOwnBalanceAndTransactions() throws Exception {
        String customerToken = loginAndGetToken("customer1", customerPassword);

        // Even if a client attempts to pass another customerId query parameter, it must be ignored
        mockMvc.perform(get("/api/customer/balance")
                        .param("customerId", "customer-002")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId", is("customer-001")))
                .andExpect(jsonPath("$.balance", is(10000.00)))
                .andExpect(jsonPath("$.active", is(true)))
                .andExpect(content().string(not(containsString("pinHash"))))
                .andExpect(content().string(not(containsString("encryptedCardNumber"))));

        mockMvc.perform(get("/api/customer/transactions")
                        .param("customerId", "customer-002")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[*].customerId", everyItem(is("customer-001"))))
                .andExpect(content().string(not(containsString("customer-002"))));
    }

    @Test
    void processEndpointRequiresValidServiceAuthenticationSeparateFromJwt() throws Exception {
        String processPayload = """
                {
                  "cardNumber": "4111111111111111",
                  "pin": "1234",
                  "amount": 150.00,
                  "type": "withdraw"
                }
                """;

        // 1. No service header -> 401
        mockMvc.perform(post("/process")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(processPayload))
                .andExpect(status().isUnauthorized());

        // 2. Wrong service secret -> 401
        mockMvc.perform(post("/process")
                        .header(serviceAuthHeader, "wrong-secret")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(processPayload))
                .andExpect(status().isUnauthorized());

        // 3. Admin/Customer JWT must NOT authenticate /process -> 401
        String adminToken = loginAndGetToken("admin", adminPassword);
        String customerToken = loginAndGetToken("customer1", customerPassword);

        mockMvc.perform(post("/process")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(processPayload))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/process")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(processPayload))
                .andExpect(status().isUnauthorized());

        // 4. Service secret must NOT authenticate dashboard APIs -> 401
        mockMvc.perform(get("/api/admin/transactions")
                        .header(serviceAuthHeader, serviceAuthSecret))
                .andExpect(status().isUnauthorized());

        // 5. Valid service secret -> 200 OK and transaction processed
        mockMvc.perform(post("/process")
                        .header(serviceAuthHeader, serviceAuthSecret)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(processPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status", is("SUCCESS")))
                .andExpect(jsonPath("$.balance", is(9850.00)));
    }

    private String loginAndGetToken(String username, String password) throws Exception {
        String body = """
                {
                  "username": "%s",
                  "password": "%s"
                }
                """.formatted(username, password);

        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        return json.get("accessToken").asString();
    }

    private Claims parseClaims(String token) {
        SecretKey key;
        try {
            byte[] decoded = Base64.getDecoder().decode(jwtSecret);
            key = decoded.length >= 32
                    ? Keys.hmacShaKeyFor(decoded)
                    : Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        } catch (IllegalArgumentException ex) {
            key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        }

        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}
