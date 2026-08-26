package com.example.healthcloud.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.entity.Consultation;
import com.example.healthcloud.service.ConsultationService;

@RestController
@RequestMapping("/api/consultations")
@CrossOrigin(origins = "http://localhost:5173")
public class ConsultationController {

        private final ConsultationService consultationService;

        public ConsultationController(
                        ConsultationService consultationService) {

                this.consultationService = consultationService;
        }

        // =========================================================
        // START CONSULTATION
        // =========================================================

        @PostMapping("/start/{appointmentId}")
        public ResponseEntity<Consultation> startConsultation(
                        @PathVariable Long appointmentId) {

                Consultation consultation = consultationService.startConsultation(
                                appointmentId);

                return ResponseEntity.ok(consultation);
        }

        // =========================================================
        // GET CONSULTATION BY CONSULTATION ID
        // =========================================================

        @GetMapping("/{consultationId}")
        public ResponseEntity<Consultation> getConsultation(
                        @PathVariable Long consultationId) {

                Consultation consultation = consultationService.getConsultationById(
                                consultationId);

                return ResponseEntity.ok(consultation);
        }

        // =========================================================
        // GET CONSULTATION BY APPOINTMENT ID
        // =========================================================

        @GetMapping("/appointment/{appointmentId}")
        public ResponseEntity<Consultation> getByAppointment(
                        @PathVariable Long appointmentId) {

                Consultation consultation = consultationService
                                .getConsultationByAppointmentId(
                                                appointmentId);

                return ResponseEntity.ok(consultation);
        }

        // =========================================================
        // COMPLETE CONSULTATION
        // =========================================================

        @PostMapping("/complete/{appointmentId}")
        public ResponseEntity<Consultation> completeConsultation(
                        @PathVariable Long appointmentId,
                        @RequestBody Consultation consultation) {

                Consultation savedConsultation = consultationService.completeConsultation(
                                appointmentId,
                                consultation);

                return new ResponseEntity<>(
                                savedConsultation,
                                HttpStatus.CREATED);
        }
}