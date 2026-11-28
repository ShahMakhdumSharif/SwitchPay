package com.switchpay.gateway.repository;

import com.switchpay.gateway.entity.SettlementItem;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SettlementItemRepository extends JpaRepository<SettlementItem, Long> {

    List<SettlementItem> findBySettlementId(Long settlementId);

    List<SettlementItem> findByTransactionRef(String transactionRef);
}
