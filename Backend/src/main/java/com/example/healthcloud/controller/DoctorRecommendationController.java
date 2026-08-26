package com.example.healthcloud.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.entity.User;
import com.example.healthcloud.service.DoctorRecommendationService;

@RestController
@RequestMapping("/api/doctors")
@CrossOrigin(origins = "http://localhost:5173")
public class DoctorRecommendationController {

    @Autowired
    private DoctorRecommendationService doctorRecommendationService;

    @GetMapping("/recommend")
    public ResponseEntity<User> recommendDoctor(
            @RequestParam String symptoms) {

        User doctor = doctorRecommendationService.recommendDoctor(symptoms);

        if (doctor == null) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(doctor);
    }
}