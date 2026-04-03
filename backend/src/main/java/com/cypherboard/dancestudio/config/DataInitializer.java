package com.cypherboard.dancestudio.config;

import com.cypherboard.dancestudio.domain.User;
import com.cypherboard.dancestudio.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public DataInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        String adminPassword = passwordEncoder.encode("admin123");
        String userPassword = passwordEncoder.encode("user123");

        userRepository.findByUsername("admin").ifPresentOrElse(
                admin -> {
                    admin.setPassword(adminPassword);
                    admin.setRole("ADMIN");
                    admin.setName("管理员");
                    userRepository.save(admin);
                },
                () -> {
                    User admin = new User();
                    admin.setUsername("admin");
                    admin.setPassword(adminPassword);
                    admin.setRole("ADMIN");
                    admin.setName("管理员");
                    userRepository.save(admin);
                }
        );

        userRepository.findByUsername("user").ifPresentOrElse(
                u -> {
                    u.setPassword(userPassword);
                    u.setRole("USER");
                    u.setName("普通用户");
                    userRepository.save(u);
                },
                () -> {
                    User user = new User();
                    user.setUsername("user");
                    user.setPassword(userPassword);
                    user.setRole("USER");
                    user.setName("普通用户");
                    userRepository.save(user);
                }
        );
    }
}
