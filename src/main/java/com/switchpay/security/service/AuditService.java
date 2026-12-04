package com.switchpay.security.service;

import com.switchpay.common.dto.AuditLogResponse;
import com.switchpay.common.port.AuditPort;
import com.switchpay.security.entity.AuditLog;
import com.switchpay.security.repository.AuditLogRepository;
import com.switchpay.security.repository.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.util.List;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuditService implements AuditPort {

    private final AuditLogRepository auditLogRepository;
    private final UserRepository userRepository;
    private final Clock clock;

    public AuditService(
            AuditLogRepository auditLogRepository,
            UserRepository userRepository,
            Clock clock) {
        this.auditLogRepository = auditLogRepository;
        this.userRepository = userRepository;
        this.clock = clock;
    }

    @Override
    @Transactional
    public void record(Long actorUserId, String action, String target, String details) {
        Long validActorId = (actorUserId != null && userRepository.existsById(actorUserId))
                ? actorUserId
                : null;
        AuditLog log = new AuditLog(validActorId, action, target, details, Instant.now(clock));
        auditLogRepository.save(log);
    }

    @Override
    @Transactional(readOnly = true)
    public List<AuditLogResponse> recent(int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return auditLogRepository.findAll(pageRequest).stream()
                .map(log -> new AuditLogResponse(
                        log.getId(),
                        log.getActorUserId(),
                        log.getAction(),
                        log.getTarget(),
                        log.getDetails(),
                        log.getCreatedAt()))
                .toList();
    }
}
