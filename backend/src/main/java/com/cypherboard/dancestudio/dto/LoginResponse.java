package com.cypherboard.dancestudio.dto;

public class LoginResponse {

    private Long userId;
    private String token;
    private String role;
    private String username;
    private String name;
    private String avatarUrl;

    public LoginResponse() {
    }

    public LoginResponse(Long userId, String token, String role, String username, String name, String avatarUrl) {
        this.userId = userId;
        this.token = token;
        this.role = role;
        this.username = username;
        this.name = name;
        this.avatarUrl = avatarUrl;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }
}
