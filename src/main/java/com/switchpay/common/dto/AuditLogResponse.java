package com.switchpay.common.dto;

import java.time.Instant;

// one row of the audit trail, shared through AuditPort so other modules never touch the entity
public record AuditLogResponse(
        Long id,
        Long actorUserId,
        String action,
        String target,
        String details,
        Instant createdAt
) {
}
