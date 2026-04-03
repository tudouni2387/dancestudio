package com.cypherboard.dancestudio.service;

import com.cypherboard.dancestudio.domain.User;
import com.cypherboard.dancestudio.dto.LoginRequest;
import com.cypherboard.dancestudio.dto.LoginResponse;
import com.cypherboard.dancestudio.repository.UserRepository;
import com.cypherboard.dancestudio.util.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest request) {
        String username = request.getUsername() != null ? request.getUsername().trim() : "";
        String password = request.getPassword() != null ? request.getPassword().trim() : "";

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("用户名或密码错误"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new RuntimeException("用户名或密码错误");
        }

        String token = JwtUtil.generateToken(user.getUsername(), user.getRole());
        return new LoginResponse(user.getId(), token, user.getRole(), user.getUsername(), user.getName(), user.getAvatarUrl());
    }
}
