package com.example.healthcloud.config;

import java.util.List;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import com.example.healthcloud.security.JwtAuthenticationFilter;

@Configuration
public class SecurityConfig {

        private final JwtAuthenticationFilter jwtAuthenticationFilter;

        public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
                this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        }

        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

                http
                                // =========================
                                // CORS
                                // =========================
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                                // =========================
                                // CSRF
                                // =========================
                                .csrf(csrf -> csrf.disable())

                                // =========================
                                // STATELESS SESSION
                                // =========================
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                                // =========================
                                // AUTHORIZATION
                                // =========================
                                .authorizeHttpRequests(auth -> auth

                                                // =========================
                                                // PUBLIC ENDPOINTS
                                                // =========================
                                                .requestMatchers(
                                                                "/api/users/register",
                                                                "/api/users/login")
                                                .permitAll()

                                                // =========================
                                                // SMART DOCTOR RECOMMENDATION
                                                // Patients can use this feature
                                                // =========================
                                                .requestMatchers("/api/doctors/recommend")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // ADMIN ENDPOINTS
                                                // =========================
                                                .requestMatchers("/api/admin/**")
                                                .hasRole("ADMIN")

                                                // =========================
                                                // DOCTOR ENDPOINTS
                                                // PATIENTS ALSO NEED ACCESS
                                                // TO SEE DOCTORS FOR BOOKING
                                                // =========================
                                                .requestMatchers("/api/doctors/**")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // PATIENT ENDPOINTS
                                                // =========================
                                                .requestMatchers("/api/patients/**")
                                                .hasAnyRole("PATIENT", "ADMIN")

                                                // =========================
                                                // HEALTH RECORDS
                                                // =========================
                                                .requestMatchers("/api/health-records/**")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // APPOINTMENTS
                                                // =========================
                                                .requestMatchers("/api/appointments/**")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // MEDICAL REPORTS
                                                // =========================
                                                .requestMatchers("/api/medical-reports/**")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // DASHBOARD
                                                // =========================
                                                .requestMatchers("/api/dashboard/**")
                                                .hasAnyRole("PATIENT", "DOCTOR", "ADMIN")

                                                // =========================
                                                // EVERYTHING ELSE
                                                // =========================
                                                .anyRequest().authenticated())

                                // =========================
                                // JWT FILTER
                                // =========================
                                .addFilterBefore(
                                                jwtAuthenticationFilter,
                                                UsernamePasswordAuthenticationFilter.class)

                                // =========================
                                // DISABLE HTTP BASIC
                                // =========================
                                .httpBasic(httpBasic -> httpBasic.disable());

                return http.build();
        }

        // =========================
        // CORS CONFIGURATION
        // =========================
        @Bean
        public CorsConfigurationSource corsConfigurationSource() {

                CorsConfiguration configuration = new CorsConfiguration();

                configuration.setAllowedOrigins(
                                List.of("http://localhost:5173"));

                configuration.setAllowedMethods(
                                List.of(
                                                "GET",
                                                "POST",
                                                "PUT",
                                                "DELETE",
                                                "OPTIONS"));

                configuration.setAllowedHeaders(
                                List.of("*"));

                configuration.setAllowCredentials(true);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();

                source.registerCorsConfiguration(
                                "/**",
                                configuration);

                return source;
        }

        // =========================
        // PASSWORD ENCODER
        // =========================
        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }
}