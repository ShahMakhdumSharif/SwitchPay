package com.switchpay.monitoring;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.switchpay.security.TestAuth;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** F9: the ops summary is for bank staff only. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class OpsIT {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TestAuth testAuth;

    @Test
    void opsSummary_asAdmin_returns200_asSeller_returns403() throws Exception {
        mockMvc.perform(get("/api/ops/summary")
                        .with(testAuth.asAdmin()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalTransactions").isNumber())
                .andExpect(jsonPath("$.countByStatus.APPROVED").isNumber())
                .andExpect(jsonPath("$.countByStatus.PENDING").isNumber())
                .andExpect(jsonPath("$.stuckPending").isNumber());

        mockMvc.perform(get("/api/ops/summary")
                        .with(testAuth.asSeller(701L, "seller701@switchpay.local")))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.status").value(403));
    }
}
