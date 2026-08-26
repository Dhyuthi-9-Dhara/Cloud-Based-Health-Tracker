package com.example.healthcloud.service;

import java.util.UUID;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.healthcloud.dto.AuthResponse;
import com.example.healthcloud.dto.ChangePasswordRequest;
import com.example.healthcloud.dto.LoginRequest;
import com.example.healthcloud.dto.RegisterRequest;
import com.example.healthcloud.entity.Role;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.repository.UserRepository;
import com.example.healthcloud.security.JwtService;

@Service
@Transactional
public class UserService {

        private final UserRepository userRepository;
        private final PasswordEncoder passwordEncoder;
        private final JwtService jwtService;

        public UserService(
                        UserRepository userRepository,
                        PasswordEncoder passwordEncoder,
                        JwtService jwtService) {

                this.userRepository = userRepository;
                this.passwordEncoder = passwordEncoder;
                this.jwtService = jwtService;
        }

        // =========================================================
        // REGISTER USER
        // =========================================================

        public AuthResponse register(RegisterRequest request) {

                // Check username
                if (userRepository.existsByUsername(request.username())) {
                        throw new IllegalArgumentException(
                                        "Username is already taken");
                }

                // Check email
                if (userRepository.existsByEmail(request.email())) {
                        throw new IllegalArgumentException(
                                        "Email is already in use");
                }

                // ADMIN cannot be created through normal registration
                if (request.role() == Role.ADMIN) {
                        throw new IllegalArgumentException(
                                        "ADMIN cannot be created through normal registration");
                }

                // If role is DOCTOR, specialization is mandatory
                if (request.role() == Role.DOCTOR
                                && request.specialization() == null) {

                        throw new IllegalArgumentException(
                                        "Specialization is required for doctors");
                }

                // Create new user
                User user = new User();

                user.setUsername(request.username());
                user.setEmail(request.email());

                // Encrypt password
                user.setPassword(
                                passwordEncoder.encode(request.password()));

                // Save role
                user.setRole(request.role());

                // Save specialization
                user.setSpecialization(request.specialization());

                // Automatically generate UUID
                user.setUserUid(UUID.randomUUID());

                // Save user
                User savedUser = userRepository.save(user);

                // Generate JWT token
                String token = jwtService.generateToken(
                                savedUser.getUsername());

                // Return response
                return new AuthResponse(
                                "User registered successfully",
                                savedUser.getId(),
                                savedUser.getUsername(),
                                savedUser.getEmail(),
                                savedUser.getRole().name(),
                                token);
        }

        // =========================================================
        // LOGIN USER
        // =========================================================

        public AuthResponse login(LoginRequest request) {

                // Find user by username
                User user = userRepository.findByUsername(
                                request.username()).orElseThrow(
                                                () -> new IllegalArgumentException(
                                                                "Invalid username or password"));

                // Check password
                if (!passwordEncoder.matches(
                                request.password(),
                                user.getPassword())) {

                        throw new IllegalArgumentException(
                                        "Invalid username or password");
                }

                // Generate JWT token
                String token = jwtService.generateToken(
                                user.getUsername());

                // Return response
                return new AuthResponse(
                                "Login successful",
                                user.getId(),
                                user.getUsername(),
                                user.getEmail(),
                                user.getRole().name(),
                                token);
        }

        // =========================================================
        // CHANGE PASSWORD
        // =========================================================

        public String changePassword(ChangePasswordRequest request) {

                // -----------------------------------------------------
                // Find the logged-in user
                // -----------------------------------------------------

                User user = userRepository.findByUsername(
                                request.username()).orElseThrow(
                                                () -> new IllegalArgumentException(
                                                                "User not found"));

                // -----------------------------------------------------
                // Verify current password
                // -----------------------------------------------------

                if (!passwordEncoder.matches(
                                request.currentPassword(),
                                user.getPassword())) {

                        throw new IllegalArgumentException(
                                        "Current password is incorrect");
                }

                // -----------------------------------------------------
                // Prevent using the same password
                // -----------------------------------------------------

                if (passwordEncoder.matches(
                                request.newPassword(),
                                user.getPassword())) {

                        throw new IllegalArgumentException(
                                        "New password must be different from current password");
                }

                // -----------------------------------------------------
                // Encrypt the new password
                // -----------------------------------------------------

                String encryptedPassword = passwordEncoder.encode(
                                request.newPassword());

                user.setPassword(encryptedPassword);

                // -----------------------------------------------------
                // Save updated password
                // -----------------------------------------------------

                userRepository.save(user);

                return "Password updated successfully";
        }
}