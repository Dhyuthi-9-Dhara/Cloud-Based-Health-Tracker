package com.example.healthcloud.dto;

import com.example.healthcloud.entity.Role;
import com.example.healthcloud.entity.Specialization;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record RegisterRequest(

                @NotBlank(message = "Username is required") String username,

                @NotBlank(message = "Email is required") @Email(message = "Invalid email format") String email,

                @NotBlank(message = "Password is required") String password,

                @NotNull(message = "Role is required") Role role,

                // Required when role is DOCTOR
                Specialization specialization

) {
}