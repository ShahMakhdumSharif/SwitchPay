package com.switchpay.common.data;

import com.switchpay.banking.entity.Account;
import com.switchpay.banking.enums.AccountStatus;
import com.switchpay.banking.enums.AccountType;
import com.switchpay.banking.repository.AccountRepository;
import com.switchpay.channel.entity.Channel;
import com.switchpay.channel.entity.ChannelStatus;
import com.switchpay.channel.repository.ChannelRepository;
import com.switchpay.common.enums.ChannelType;
import com.switchpay.common.enums.RoleName;
import com.switchpay.gateway.entity.Merchant;
import com.switchpay.gateway.entity.MerchantStatus;
import com.switchpay.gateway.repository.MerchantRepository;
import com.switchpay.security.entity.Role;
import com.switchpay.security.entity.User;
import com.switchpay.security.repository.RoleRepository;
import com.switchpay.security.repository.UserRepository;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.Instant;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Profile-guarded demo data loader.
 * Loads sample BUYER and SELLER users, funded accounts, merchant, and channels
 * when the application is launched with the "demo" profile.
 * Credentials use configurable properties/placeholders and are not hardcoded.
 */
@Component
@Profile("demo")
public class DemoDataLoader implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataLoader.class);

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final AccountRepository accountRepository;
    private final MerchantRepository merchantRepository;
    private final ChannelRepository channelRepository;
    private final PasswordEncoder passwordEncoder;
    private final Clock clock;

    private final String buyerEmail;
    private final String buyerPassword;
    private final String sellerEmail;
    private final String sellerPassword;
    private final String adminEmail;
    private final String adminPassword;

    public DemoDataLoader(
            UserRepository userRepository,
            RoleRepository roleRepository,
            AccountRepository accountRepository,
            MerchantRepository merchantRepository,
            ChannelRepository channelRepository,
            PasswordEncoder passwordEncoder,
            Clock clock,
            @Value("${switchpay.demo.buyer.email:buyer@switchpay.local}") String buyerEmail,
            @Value("${switchpay.demo.buyer.password:DemoBuyer123!}") String buyerPassword,
            @Value("${switchpay.demo.seller.email:seller@switchpay.local}") String sellerEmail,
            @Value("${switchpay.demo.seller.password:DemoSeller123!}") String sellerPassword,
            @Value("${switchpay.demo.admin.email:admin@switchpay.local}") String adminEmail,
            @Value("${switchpay.demo.admin.password:DemoAdmin123!}") String adminPassword) {
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.accountRepository = accountRepository;
        this.merchantRepository = merchantRepository;
        this.channelRepository = channelRepository;
        this.passwordEncoder = passwordEncoder;
        this.clock = clock;
        this.buyerEmail = buyerEmail;
        this.buyerPassword = buyerPassword;
        this.sellerEmail = sellerEmail;
        this.sellerPassword = sellerPassword;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        log.info("Loading demo data for profile 'demo'...");

        // 1. Roles
        Role adminRole = findOrCreateRole(RoleName.ADMIN);
        Role sellerRole = findOrCreateRole(RoleName.SELLER);
        Role buyerRole = findOrCreateRole(RoleName.BUYER);

        // 2. Users
        User adminUser = findOrCreateUser(adminEmail, adminPassword, "Demo Administrator", Set.of(adminRole));
        User buyerUser = findOrCreateUser(buyerEmail, buyerPassword, "Demo Buyer User", Set.of(buyerRole));
        User sellerUser = findOrCreateUser(sellerEmail, sellerPassword, "Demo Merchant Seller", Set.of(sellerRole));

        // 3. Accounts
        Instant now = Instant.now(clock);
        findOrCreateAccount("ACC-1001", buyerUser.getId(), AccountType.SAVINGS, new BigDecimal("50000.00"), AccountStatus.ACTIVE, "BDT");
        findOrCreateAccount("ACC-2001", buyerUser.getId(), AccountType.SAVINGS, new BigDecimal("50000.00"), AccountStatus.ACTIVE, "BDT");
        findOrCreateAccount("ACC-SELLER-01", sellerUser.getId(), AccountType.CURRENT, new BigDecimal("10000.00"), AccountStatus.ACTIVE, "BDT");
        findOrCreateAccount("SYS-CASH", null, AccountType.CURRENT, new BigDecimal("10000000.00"), AccountStatus.ACTIVE, "BDT");
        findOrCreateAccount("SYS-MERCHANT-PAYABLE", null, AccountType.CURRENT, new BigDecimal("1000000.00"), AccountStatus.ACTIVE, "BDT");

        // 4. Merchant
        if (!merchantRepository.findByUserId(sellerUser.getId()).isPresent()) {
            Merchant merchant = new Merchant();
            merchant.setUserId(sellerUser.getId());
            merchant.setBusinessName("Demo Electronics Store");
            merchant.setSettlementAccountNo("ACC-SELLER-01");
            merchant.setStatus(MerchantStatus.ACTIVE);
            merchant.setCreatedAt(now);
            merchantRepository.save(merchant);
            log.info("Created demo merchant for seller: {}", sellerEmail);
        }

        // 5. Channels
        findOrCreateChannel("ATM", ChannelType.ATM, "Default ATM Terminal", "Dhaka Central Branch");
        findOrCreateChannel("MOBILE", ChannelType.MOBILE, "SwitchPay Mobile Banking", "Nationwide Mobile Network");
        findOrCreateChannel("WEB", ChannelType.WEB, "SwitchPay Web Checkout Gateway", "Online Gateway");

        log.info("Demo data load complete.");
    }

    private Role findOrCreateRole(RoleName roleName) {
        return roleRepository.findByName(roleName.name())
                .orElseGet(() -> roleRepository.save(new Role(roleName.name())));
    }

    private User findOrCreateUser(String email, String password, String fullName, Set<Role> roles) {
        String normalizedEmail = email.trim().toLowerCase();
        return userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseGet(() -> {
                    User user = new User();
                    user.setEmail(normalizedEmail);
                    user.setPasswordHash(passwordEncoder.encode(password));
                    user.setFullName(fullName);
                    user.setActive(true);
                    user.setRoles(roles);
                    user.setCreatedAt(Instant.now(clock));
                    User saved = userRepository.save(user);
                    log.info("Created demo user: {}", normalizedEmail);
                    return saved;
                });
    }

    private Account findOrCreateAccount(String accountNo, Long userId, AccountType type, BigDecimal balance, AccountStatus status, String currency) {
        return accountRepository.findByAccountNo(accountNo)
                .orElseGet(() -> {
                    Account account = new Account(accountNo, userId, type, balance, status, currency);
                    Account saved = accountRepository.save(account);
                    log.info("Created demo account: {}", accountNo);
                    return saved;
                });
    }

    private Channel findOrCreateChannel(String code, ChannelType type, String name, String location) {
        return channelRepository.findByCode(code)
                .orElseGet(() -> {
                    Channel channel = new Channel();
                    channel.setCode(code);
                    channel.setType(type);
                    channel.setName(name);
                    channel.setLocation(location);
                    channel.setStatus(ChannelStatus.ACTIVE);
                    channel.setCreatedAt(Instant.now(clock));
                    Channel saved = channelRepository.save(channel);
                    log.info("Created demo channel: {}", code);
                    return saved;
                });
    }
}
