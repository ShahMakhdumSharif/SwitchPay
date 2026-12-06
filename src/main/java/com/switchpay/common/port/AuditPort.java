package com.switchpay.common.port;

import com.switchpay.common.dto.AuditLogResponse;
import java.util.List;

public interface AuditPort {

    void record(Long actorUserId, String action, String target, String details);

    // newest first, used by the ops screen
    List<AuditLogResponse> recent(int page, int size);

    default void record(String actor, String action, String target, String details) {
        Long actorId = null;
        if (actor != null) {
            try {
                actorId = Long.parseLong(actor);
            } catch (NumberFormatException ignored) {
                actorId = null;
            }
        }
        record(actorId, action, target, details);
    }
}
