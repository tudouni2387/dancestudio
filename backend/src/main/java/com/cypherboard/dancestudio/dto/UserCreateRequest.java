package com.cypherboard.dancestudio.dto;

import jakarta.validation.constraints.NotBlank;

public class UserCreateRequest {

    @NotBlank
    private String username;

    @NotBlank
    private String password;

    private String name;

    @NotBlank
    private String role; // USER, ADMIN

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }
}
