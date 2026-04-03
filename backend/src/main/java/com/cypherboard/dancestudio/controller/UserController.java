package com.cypherboard.dancestudio.controller;

import com.cypherboard.dancestudio.domain.User;
import com.cypherboard.dancestudio.dto.UserCreateRequest;
import com.cypherboard.dancestudio.repository.UserRepository;
import com.cypherboard.dancestudio.service.LocalStorageService;
import com.cypherboard.dancestudio.util.JwtUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Tag(name = "用户管理")
public class UserController {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final LocalStorageService localStorageService;

    public UserController(UserRepository userRepository, PasswordEncoder passwordEncoder, LocalStorageService localStorageService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.localStorageService = localStorageService;
    }

    @GetMapping("/me")
    @Operation(summary = "获取当前登录用户信息")
    public ResponseEntity<?> me() {
        String username = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByUsername(username)
                .map(u -> ResponseEntity.ok(Map.of(
                        "id", u.getId(),
                        "username", u.getUsername(),
                        "name", u.getName(),
                        "role", u.getRole(),
                        "avatarUrl", u.getAvatarUrl() != null ? u.getAvatarUrl() : ""
                )))
                .orElse(ResponseEntity.status(401).build());
    }

    @PostMapping("/me/avatar")
    @Operation(summary = "上传当前用户头像")
    public ResponseEntity<?> uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @RequestHeader(value = "Authorization", required = false) String authorization
    ) {
        String username = null;

        // 优先从请求头解析 token，避免 SecurityContext 没注入导致取不到当前用户
        if (authorization != null && authorization.startsWith("Bearer ")) {
            String token = authorization.substring(7);
            try {
                username = JwtUtil.getUsernameFromToken(token);
            } catch (Exception ignored) {
                // token 无效则回退到 SecurityContext
            }
        }

        if (username == null || username.isBlank()) {
            if (SecurityContextHolder.getContext().getAuthentication() != null) {
                username = SecurityContextHolder.getContext().getAuthentication().getName();
            }
        }

        if (username == null || username.isBlank() || "anonymousUser".equalsIgnoreCase(username)) {
            return ResponseEntity.status(401).build();
        }

        return userRepository.findByUsername(username)
                .map(user -> {
                    try {
                        String url = localStorageService.save(file, "avatars");
                        user.setAvatarUrl(url);
                        userRepository.save(user);
                        return ResponseEntity.ok(Map.of("url", url, "avatarUrl", url));
                    } catch (Exception e) {
                        return ResponseEntity.badRequest().body(Map.of("message", "上传失败: " + e.getMessage()));
                    }
                })
                .orElse(ResponseEntity.status(401).build());
    }

    @GetMapping
    @Operation(summary = "查询所有用户")
    public List<User> list() {
        return userRepository.findAll();
    }

    @PostMapping
    @Operation(summary = "新增用户（管理员）")
    public ResponseEntity<?> create(@Valid @RequestBody UserCreateRequest request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().body(java.util.Map.of("message", "用户名已存在"));
        }
        User user = new User();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole() != null ? request.getRole() : "USER");
        user.setName(request.getName() != null ? request.getName() : request.getUsername());
        return ResponseEntity.ok(userRepository.save(user));
    }
}
