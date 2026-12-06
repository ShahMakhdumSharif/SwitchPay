package com.switchpay.gateway.controller;

import com.switchpay.channel.dto.ChannelTransactionRequest;
import com.switchpay.common.dto.TransactionResponse;
import com.switchpay.gateway.service.CheckoutPaymentService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CheckoutPaymentController {

    private final CheckoutPaymentService checkoutPaymentService;

    public CheckoutPaymentController(CheckoutPaymentService checkoutPaymentService) {
        this.checkoutPaymentService = checkoutPaymentService;
    }

    // APPROVED and DECLINED both return 200 with the outcome (C4)
    @PostMapping("/api/channels/web/checkout/{token}/pay")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<TransactionResponse> pay(
            @PathVariable String token,
            @Valid @RequestBody ChannelTransactionRequest body,
            @AuthenticationPrincipal(expression = "userId") Long userId) {
        return ResponseEntity.ok(checkoutPaymentService.pay(token, body, userId));
    }
}
