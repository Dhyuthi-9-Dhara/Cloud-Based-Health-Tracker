package com.example.healthcloud.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.entity.Role;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.repository.UserRepository;

@RestController
@RequestMapping("/api/doctors")
public class DoctorController {

    private final UserRepository userRepository;

    public DoctorController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<User>> getAllDoctors() {
        List<User> doctors = userRepository.findByRole(Role.DOCTOR);
        return ResponseEntity.ok(doctors);
    }
}