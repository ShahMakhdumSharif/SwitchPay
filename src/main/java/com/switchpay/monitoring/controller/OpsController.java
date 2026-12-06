package com.switchpay.monitoring.controller;

import com.switchpay.common.dto.AuditLogResponse;
import com.switchpay.common.dto.TransactionResponse;
import com.switchpay.common.enums.TransactionStatus;
import com.switchpay.monitoring.dto.OpsSummaryResponse;
import com.switchpay.monitoring.service.OpsService;
import java.time.Instant;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ops")
public class OpsController {

    private final OpsService opsService;

    public OpsController(OpsService opsService) {
        this.opsService = opsService;
    }

    @GetMapping("/transactions")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TransactionResponse>> transactions(
            @RequestParam(required = false) TransactionStatus status,
            @RequestParam(required = false) String channel,
            @RequestParam(required = false) Instant from,
            @RequestParam(required = false) Instant to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(opsService.transactions(status, channel, from, to, page, size));
    }

    @GetMapping("/failed")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TransactionResponse>> failed(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(opsService.failed(page, size));
    }

    @GetMapping("/stuck")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<TransactionResponse>> stuck(
            @RequestParam(defaultValue = "15") int olderThanMinutes) {
        return ResponseEntity.ok(opsService.stuck(olderThanMinutes));
    }

    @GetMapping("/summary")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OpsSummaryResponse> summary() {
        return ResponseEntity.ok(opsService.summary());
    }

    @GetMapping("/audit-logs")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<AuditLogResponse>> auditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(opsService.auditLogs(page, size));
    }
}
