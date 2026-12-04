package com.paytabs.transaction_processor;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.notNullValue;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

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
import com.paytabs.transaction_processor.security.AuthenticatedUser;
import com.paytabs.transaction_processor.security.CardEncryptionService;
import com.paytabs.transaction_processor.security.CardNumberHashService;
import com.paytabs.transaction_processor.security.JwtService;
import com.paytabs.transaction_processor.security.PinHashService;
import com.paytabs.transaction_processor.security.Role;

import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class CustomerTopUpIntegrationTests {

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

    @Autowired
    private JwtService jwtService;

    @Value("${app.auth.admin.password}")
    private String adminPassword;

    @Value("${app.auth.customer.password}")
    private String customerPassword;

    @Value("${app.service-auth.header-name}")
    private String serviceAuthHeader;

    @Value("${app.service-auth.secret}")
    private String serviceAuthSecret;

    @BeforeEach
    void setUp() {
        transactionRepository.deleteAll();

        String demoCardHash = cardNumberHashService.hashCardNumber("4111111111111111");
        Card demoCard = cardRepository.findByCardNumberHash(demoCardHash).orElseThrow();
        demoCard.setBalance(new BigDecimal("10000.00"));
        demoCard.setActive(true);
        cardRepository.save(demoCard);

        String otherCardNumber = "4222222222222222";
        String otherCardHash = cardNumberHashService.hashCardNumber(otherCardNumber);
        Card otherCard = cardRepository.findByCardNumberHash(otherCardHash).orElseGet(() -> {
            Card card = new Card();
            card.setCardNumberHash(otherCardHash);
            card.setEncryptedCardNumber(cardEncryptionService.encrypt(otherCardNumber));
            card.setPinHash(pinHashService.hashPin("5678"));
            card.setCustomerId("customer-002");
            return card;
        });
        otherCard.setBalance(new BigDecimal("50000.00"));
        otherCard.setActive(true);
        cardRepository.save(otherCard);
    }

    @Test
    void customerTopUpSucceedsUpdatesBalanceAndRecordsTransaction() throws Exception {
        String customerToken = loginAndGetToken("customer1", customerPassword);

        mockMvc.perform(post("/api/customer/topup")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 500}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.message", is("Top-up successful")))
                .andExpect(jsonPath("$.transactionReference", notNullValue()))
                .andExpect(jsonPath("$.amount", is(500)))
                .andExpect(jsonPath("$.updatedBalance", is(10500.00)))
                .andExpect(content().string(not(containsString("pinHash"))))
                .andExpect(content().string(not(containsString("encryptedCardNumber"))))
                .andExpect(content().string(not(containsString("cardNumberHash"))))
                .andExpect(content().string(not(containsString("4111111111111111"))));

        mockMvc.perform(get("/api/customer/balance")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.customerId", is("customer-001")))
                .andExpect(jsonPath("$.balance", is(10500.00)));

        mockMvc.perform(get("/api/customer/transactions")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].customerId", is("customer-001")))
                .andExpect(jsonPath("$[0].type", is("topup")))
                .andExpect(jsonPath("$[0].amount", is(500.00)))
                .andExpect(jsonPath("$[0].status", is("SUCCESS")))
                .andExpect(jsonPath("$[0].message", is("Top-up successful")));
    }

    @Test
    void customerTopUpIgnoresClientSuppliedCustomerIdOrCardNumber() throws Exception {
        String customerToken = loginAndGetToken("customer1", customerPassword);

        String spoofedPayload = """
                {
                  "amount": 250,
                  "customerId": "customer-002",
                  "cardNumber": "4222222222222222"
                }
                """;

        mockMvc.perform(post("/api/customer/topup")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(spoofedPayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success", is(true)))
                .andExpect(jsonPath("$.updatedBalance", is(10250.00)));

        Card otherCard = cardRepository.findByCustomerId("customer-002").get(0);
        assertEquals(0, new BigDecimal("50000.00").compareTo(otherCard.getBalance()));
    }

    @Test
    void customerTopUpRejectsInvalidAmounts() throws Exception {
        String customerToken = loginAndGetToken("customer1", customerPassword);

        for (String payload : List.of("{\"amount\": 0}", "{\"amount\": -50}", "{}")) {
            mockMvc.perform(post("/api/customer/topup")
                            .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content(payload))
                    .andExpect(status().isBadRequest())
                    .andExpect(jsonPath("$.status", is(400)));
        }

        Card demoCard = cardRepository.findByCustomerId("customer-001").get(0);
        assertEquals(0, new BigDecimal("10000.00").compareTo(demoCard.getBalance()));
    }

    @Test
    void customerTopUpEnforcesAuthenticationAndCustomerRole() throws Exception {
        String adminToken = loginAndGetToken("admin", adminPassword);

        mockMvc.perform(post("/api/customer/topup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 100}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/customer/topup")
                        .header(serviceAuthHeader, serviceAuthSecret)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 100}"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(post("/api/customer/topup")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 100}"))
                .andExpect(status().isForbidden());
    }

    @Test
    void customerTopUpDeclinesWhenCardIsInactiveAndRecordsHistory() throws Exception {
        String demoCardHash = cardNumberHashService.hashCardNumber("4111111111111111");
        Card demoCard = cardRepository.findByCardNumberHash(demoCardHash).orElseThrow();
        demoCard.setActive(false);
        cardRepository.save(demoCard);

        String customerToken = loginAndGetToken("customer1", customerPassword);

        mockMvc.perform(post("/api/customer/topup")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 300}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success", is(false)))
                .andExpect(jsonPath("$.message", is("Card is inactive")))
                .andExpect(jsonPath("$.transactionReference", notNullValue()))
                .andExpect(jsonPath("$.updatedBalance").doesNotExist());

        Card reloaded = cardRepository.findByCardNumberHash(demoCardHash).orElseThrow();
        assertEquals(0, new BigDecimal("10000.00").compareTo(reloaded.getBalance()));

        List<Transaction> txs = transactionRepository.findByCustomerIdOrderByCreatedAtDesc("customer-001");
        assertEquals(1, txs.size());
        assertEquals("DECLINED", txs.get(0).getStatus());
        assertEquals("Card is inactive", txs.get(0).getMessage());
    }

    @Test
    void customerTopUpReturnsNotFoundWhenCustomerHasNoCard() throws Exception {
        AuthenticatedUser noCardUser = AuthenticatedUser.forJwt("nocard", Role.CUSTOMER, "customer-999");
        String token = jwtService.generateToken(noCardUser);

        mockMvc.perform(post("/api/customer/topup")
                        .header(HttpHeaders.AUTHORIZATION, "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\": 100}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status", is(404)));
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
}
