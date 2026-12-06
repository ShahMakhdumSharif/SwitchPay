package com.switchpay.common.data;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.switchpay.banking.entity.Account;
import com.switchpay.banking.repository.AccountRepository;
import com.switchpay.channel.entity.Channel;
import com.switchpay.channel.repository.ChannelRepository;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.repository.MerchantRepository;
import com.switchpay.security.entity.Role;
import com.switchpay.security.entity.User;
import com.switchpay.security.repository.RoleRepository;
import com.switchpay.security.repository.UserRepository;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class DemoDataLoaderTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private RoleRepository roleRepository;

    @Mock
    private AccountRepository accountRepository;

    @Mock
    private MerchantRepository merchantRepository;

    @Mock
    private ChannelRepository channelRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    private DemoDataLoader demoDataLoader;

    @BeforeEach
    void setUp() {
        Clock clock = Clock.fixed(Instant.parse("2026-11-24T12:00:00Z"), ZoneOffset.UTC);
        demoDataLoader = new DemoDataLoader(
                userRepository,
                roleRepository,
                accountRepository,
                merchantRepository,
                channelRepository,
                passwordEncoder,
                clock,
                "buyer@switchpay.local",
                "DemoBuyer123!",
                "seller@switchpay.local",
                "DemoSeller123!",
                "admin@switchpay.local",
                "DemoAdmin123!"
        );
    }

    @Test
    @DisplayName("DemoDataLoader initializes missing users, accounts, merchant and channels")
    void run_createsDemoDataWhenMissing() {
        when(roleRepository.findByName(anyString())).thenAnswer(inv -> Optional.of(new Role((String) inv.getArgument(0))));
        when(userRepository.findByEmailIgnoreCase(anyString())).thenReturn(Optional.empty());
        when(passwordEncoder.encode(anyString())).thenReturn("hashed-secret");

        when(userRepository.save(any(User.class))).thenAnswer(inv -> {
            User u = inv.getArgument(0);
            u.setId(99L);
            return u;
        });

        when(accountRepository.findByAccountNo(anyString())).thenReturn(Optional.empty());
        when(merchantRepository.findByUserId(any())).thenReturn(Optional.empty());
        when(channelRepository.findByCode(anyString())).thenReturn(Optional.empty());

        demoDataLoader.run(null);

        // Verifies 3 demo users created (admin, buyer, seller)
        verify(userRepository, times(3)).save(any(User.class));

        // Verifies 5 demo accounts created
        verify(accountRepository, times(5)).save(any(Account.class));

        // Verifies demo merchant created
        verify(merchantRepository).save(any(Merchant.class));

        // Verifies 3 demo channels created (ATM, MOBILE, WEB)
        verify(channelRepository, times(3)).save(any(Channel.class));
    }
}
