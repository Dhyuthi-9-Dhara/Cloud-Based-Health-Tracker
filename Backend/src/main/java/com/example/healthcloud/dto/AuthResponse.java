package com.example.healthcloud.dto;

public record AuthResponse(
        String message,
        Long userId,
        String username,
        String email,
        String role,
        String token) {
}