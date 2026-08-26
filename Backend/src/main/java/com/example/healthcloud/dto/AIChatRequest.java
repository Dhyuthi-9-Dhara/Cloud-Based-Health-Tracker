package com.example.healthcloud.dto;

import jakarta.validation.constraints.NotBlank;

public record AIChatRequest(

        @NotBlank(message = "Message is required") String message

) {
}