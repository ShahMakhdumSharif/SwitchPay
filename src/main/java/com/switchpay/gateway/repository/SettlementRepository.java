package com.switchpay.gateway.repository;

import com.switchpay.gateway.entity.Settlement;
import com.switchpay.gateway.entity.SettlementStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SettlementRepository extends JpaRepository<Settlement, Long> {

    Optional<Settlement> findFirstByMerchantIdAndStatus(Long merchantId, SettlementStatus status);

    List<Settlement> findByStatus(SettlementStatus status);

    List<Settlement> findByMerchantIdOrderByIdDesc(Long merchantId);

    List<Settlement> findAllByOrderByIdDesc();
}
