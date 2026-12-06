package com.switchpay.gateway;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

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

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class MerchantIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private TestAuth testAuth;

    private String openAccount(Long ownerId) throws Exception {
        String accountNo = "ACC-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        CreateAccountRequest request = new CreateAccountRequest(
                accountNo, ownerId, AccountType.CURRENT, BigDecimal.ZERO, "BDT");
        mockMvc.perform(post("/api/accounts")
                        .with(testAuth.asAdmin())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());
        return accountNo;
    }

    @Test
    void register_withOwnBusinessAccount_returns201() throws Exception {
        // merchants reference a real user row, so sign a seller up first
        String email = "seller-" + UUID.randomUUID().toString().substring(0, 8) + "@switchpay.local";
        String body = "{\"fullName\":\"Corner Shop Owner\",\"email\":\"" + email
                + "\",\"password\":\"Seller12345!\",\"role\":\"SELLER\"}";
        String created = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        Long sellerId = objectMapper.readTree(created).get("id").asLong();
        String accountNo = openAccount(sellerId);

        mockMvc.perform(post("/api/merchants")
                        .with(testAuth.asSeller(sellerId, email))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MerchantRequest("Corner Shop", accountNo))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.settlementAccountNo").value(accountNo));
    }

    @Test
    void register_withSomeoneElsesAccount_returns422() throws Exception {
        String otherPersonsAccount = openAccount(502L);

        mockMvc.perform(post("/api/merchants")
                        .with(testAuth.asSeller(503L, "seller503@switchpay.local"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MerchantRequest("Corner Shop", otherPersonsAccount))))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.status").value(422));
    }

    @Test
    void register_withUnknownAccount_returns422() throws Exception {
        mockMvc.perform(post("/api/merchants")
                        .with(testAuth.asSeller(504L, "seller504@switchpay.local"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new MerchantRequest("Corner Shop", "ACC-NOPE-0000"))))
                .andExpect(status().isUnprocessableEntity());
    }
}
