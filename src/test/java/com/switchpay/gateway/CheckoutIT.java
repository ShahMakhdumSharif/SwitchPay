package com.switchpay.gateway;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.switchpay.banking.dto.CreateAccountRequest;
import com.switchpay.banking.enums.AccountType;
import com.switchpay.gateway.dto.MerchantRequest;
import com.switchpay.security.TestAuth;
import java.math.BigDecimal;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** F4 payment links: who may create one, and paying one end to end. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class CheckoutIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TestAuth testAuth;

    private static String unique(String prefix) {
        return prefix + UUID.randomUUID().toString().substring(0, 8);
    }

    // signs a real user up (merchants and transactions reference real user rows) and returns its id
    private Long register(String email, String role) throws Exception {
        String body = "{\"fullName\":\"Checkout Test\",\"email\":\"" + email
                + "\",\"password\":\"Checkout123!\",\"role\":\"" + role + "\"}";
        String created = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return objectMapper.readTree(created).get("id").asLong();
    }

    private String openAccount(Long ownerId, String openingDeposit) throws Exception {
        String accountNo = unique("ACC-").toUpperCase();
        CreateAccountRequest request = new CreateAccountRequest(
                accountNo, ownerId, AccountType.CURRENT, new BigDecimal(openingDeposit), "BDT");
        mockMvc.perform(post("/api/accounts")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
        return accountNo;
    }

    @Test
    void createCheckoutSession_asBuyer_returns403() throws Exception {
        mockMvc.perform(post("/api/checkout-sessions")
                        .with(testAuth.asBuyer(601L, "buyer601@switchpay.local"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":500.00,\"expiresInMinutes\":30}"))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }

    @Test
    void payCheckoutSession_asBuyer_isApprovedAndSessionPaid() throws Exception {
        String sellerEmail = unique("seller-") + "@switchpay.local";
        String buyerEmail = unique("buyer-") + "@switchpay.local";
        Long sellerId = register(sellerEmail, "SELLER");
        Long buyerId = register(buyerEmail, "BUYER");
        String payoutAccount = openAccount(sellerId, "0.00");
        String buyerAccount = openAccount(buyerId, "5000.00");

        mockMvc.perform(post("/api/merchants")
                        .with(testAuth.asSeller(sellerId, sellerEmail))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MerchantRequest("Checkout Test Shop", payoutAccount))))
                .andExpect(status().isCreated());

        String session = mockMvc.perform(post("/api/checkout-sessions")
                        .with(testAuth.asSeller(sellerId, sellerEmail))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"amount\":500.00,\"expiresInMinutes\":30}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("CREATED"))
                .andReturn().getResponse().getContentAsString();
        String token = objectMapper.readTree(session).get("token").asText();

        String payBody = "{\"channelCode\":\"WEB\",\"type\":\"MERCHANT_PAYMENT\",\"sourceAccountNo\":\"" + buyerAccount
                + "\",\"amount\":500.00,\"idempotencyKey\":\"" + UUID.randomUUID() + "\"}";
        String paid = mockMvc.perform(post("/api/channels/web/checkout/" + token + "/pay")
                        .with(testAuth.asBuyer(buyerId, buyerEmail))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payBody))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("APPROVED"))
                .andReturn().getResponse().getContentAsString();
        String reference = objectMapper.readTree(paid).get("reference").asText();

        // the seller sees the link as PAID, with the paying transaction's reference
        String sessions = mockMvc.perform(get("/api/checkout-sessions")
                        .with(testAuth.asSeller(sellerId, sellerEmail)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        JsonNode link = objectMapper.readTree(sessions).get(0);
        assertThat(link.get("token").asText()).isEqualTo(token);
        assertThat(link.get("status").asText()).isEqualTo("PAID");
        assertThat(link.get("transactionRef").asText()).isEqualTo(reference);

        // the money left the buyer's account
        mockMvc.perform(get("/api/accounts/" + buyerAccount)
                        .with(testAuth.asBuyer(buyerId, buyerEmail)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.balance").value(4500.00));
    }
}
