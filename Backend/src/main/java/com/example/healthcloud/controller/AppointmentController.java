package com.example.healthcloud.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.entity.Appointment;
import com.example.healthcloud.service.AppointmentService;

@RestController
@RequestMapping("/api/appointments")
@CrossOrigin(origins = "http://localhost:5173")
public class AppointmentController {

    private final AppointmentService appointmentService;

    public AppointmentController(AppointmentService appointmentService) {
        this.appointmentService = appointmentService;
    }

    // =========================
    // Patient Dashboard
    // Get appointments by patient username
    // =========================
    @GetMapping
    public ResponseEntity<List<Appointment>> getAppointmentsByUsername(
            @RequestParam String username) {

        List<Appointment> appointments = appointmentService.getAppointmentsByUsername(username);

        return ResponseEntity.ok(appointments);
    }

    // =========================
    // Doctor Dashboard
    // Get only appointments assigned to this doctor
    // =========================
    @GetMapping("/doctor")
    public ResponseEntity<List<Appointment>> getDoctorAppointments(
            @RequestParam String username) {

        List<Appointment> appointments = appointmentService.getAppointmentsByDoctor(username);

        return ResponseEntity.ok(appointments);
    }

    // =========================
    // Get appointment by ID
    // =========================
    @GetMapping("/{id}")
    public ResponseEntity<Appointment> getAppointmentById(
            @PathVariable Long id) {

        Appointment appointment = appointmentService.getAppointmentById(id);

        return ResponseEntity.ok(appointment);
    }

    // =========================
    // Create appointment
    // =========================
    @PostMapping
    public ResponseEntity<Appointment> createAppointment(
            @RequestBody Appointment appointment,
            @RequestParam String username) {

        Appointment createdAppointment = appointmentService.createAppointment(appointment, username);

        return new ResponseEntity<>(
                createdAppointment,
                HttpStatus.CREATED);
    }

    // =========================
    // Update appointment
    // =========================
    @PutMapping("/{id}")
    public ResponseEntity<Appointment> updateAppointment(
            @PathVariable Long id,
            @RequestBody Appointment appointmentDetails) {

        Appointment updatedAppointment = appointmentService.updateAppointment(id, appointmentDetails);

        return ResponseEntity.ok(updatedAppointment);
    }

    // =========================
    // Doctor approves appointment
    // =========================
    @PutMapping("/{id}/approve")
    public ResponseEntity<Appointment> approveAppointment(
            @PathVariable Long id) {

        Appointment approvedAppointment = appointmentService.approveAppointment(id);

        return ResponseEntity.ok(approvedAppointment);
    }

    // =========================
    // Delete appointment
    // =========================
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAppointment(
            @PathVariable Long id) {

        appointmentService.deleteAppointment(id);

        return ResponseEntity.noContent().build();
    }
}