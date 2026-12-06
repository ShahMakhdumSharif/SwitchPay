package com.switchpay.gateway.service;

import com.switchpay.channel.adapter.ChannelAdapterFactory;
import com.switchpay.channel.dto.ChannelTransactionRequest;
import com.switchpay.channel.entity.Channel;
import com.switchpay.common.dto.TransactionRequest;
import com.switchpay.common.dto.TransactionResponse;
import com.switchpay.common.enums.ChannelType;
import com.switchpay.common.exception.NotFoundException;
import com.switchpay.common.exception.UnprocessableException;
import com.switchpay.common.port.SwitchPort;
import com.switchpay.gateway.entity.CheckoutSession;
import com.switchpay.gateway.repository.CheckoutSessionRepository;
import org.springframework.stereotype.Service;

/**
 * BUYER pays a checkout session on the web channel.
 * WebChannelAdapter builds the canonical request, we add the merchant and session,
 * and the switch runs it (PaymentTransactionHandler does the checks and moves the money).
 */
@Service
public class CheckoutPaymentService {

    private final CheckoutSessionRepository checkoutSessionRepository;
    private final ChannelAdapterFactory channelAdapterFactory;
    private final SwitchPort switchPort;

    public CheckoutPaymentService(CheckoutSessionRepository checkoutSessionRepository,
                                  ChannelAdapterFactory channelAdapterFactory,
                                  SwitchPort switchPort) {
        this.checkoutSessionRepository = checkoutSessionRepository;
        this.channelAdapterFactory = channelAdapterFactory;
        this.switchPort = switchPort;
    }

    public TransactionResponse pay(String token, ChannelTransactionRequest body, Long buyerUserId) {
        CheckoutSession session = checkoutSessionRepository.findByToken(token)
                .orElseThrow(() -> new NotFoundException("Checkout session not found"));

        Channel channel = channelAdapterFactory.getActiveChannel(body.channelCode());
        if (channel.getType() != ChannelType.WEB) {
            throw new UnprocessableException("Checkout can only be paid on a WEB channel");
        }

        TransactionRequest request = channelAdapterFactory.getAdapter(channel)
                .toCanonical(body, channel, buyerUserId);

        // the switch stores these on the transaction (settlement and refunds need them)
        request.setMerchantId(session.getMerchantId());
        request.setCheckoutSessionId(session.getId());
        request.setCheckoutSessionToken(token);

        return switchPort.submit(request);
    }
}
