package com.example.healthcloud.entity;

import java.time.LocalDateTime;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "appointments")
public class Appointment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "doctor_name", nullable = false)
    private String doctorName;

    /*
     * IMPORTANT:
     * LocalDateTime stores the appointment date and time
     * WITHOUT timezone conversion.
     *
     * Example:
     * 2026-08-17T20:10
     *
     * remains:
     * 2026-08-17 20:10
     */
    @Column(name = "appointment_time", nullable = false)
    private LocalDateTime appointmentTime;

    @Column(name = "reason")
    private String reason;

    // SCHEDULED, APPROVED, COMPLETED, CANCELLED
    @Column(name = "status")
    private String status;

    // ONLINE, OFFLINE
    @Column(name = "consultation_type")
    private String consultationType;

    @Column(name = "reminded_24h")
    private boolean reminded24h = false;

    @Column(name = "reminded_1h")
    private boolean reminded1h = false;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnore
    private User user;

    // Default constructor
    public Appointment() {
    }

    // All-args constructor
    public Appointment(
            Long id,
            String doctorName,
            LocalDateTime appointmentTime,
            String reason,
            String status,
            String consultationType,
            User user) {

        this.id = id;
        this.doctorName = doctorName;
        this.appointmentTime = appointmentTime;
        this.reason = reason;
        this.status = status;
        this.consultationType = consultationType;
        this.user = user;
    }

    @PrePersist
    public void prePersist() {

        if (status == null || status.isBlank()) {
            status = "SCHEDULED";
        }

        if (consultationType == null ||
                consultationType.isBlank()) {

            consultationType = "ONLINE";
        }
    }

    // =========================================================
    // GETTERS AND SETTERS
    // =========================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getDoctorName() {
        return doctorName;
    }

    public void setDoctorName(String doctorName) {
        this.doctorName = doctorName;
    }

    public LocalDateTime getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(
            LocalDateTime appointmentTime) {

        this.appointmentTime = appointmentTime;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getConsultationType() {
        return consultationType;
    }

    public void setConsultationType(
            String consultationType) {

        this.consultationType = consultationType;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public boolean isReminded24h() {
        return reminded24h;
    }

    public void setReminded24h(boolean reminded24h) {
        this.reminded24h = reminded24h;
    }

    public boolean isReminded1h() {
        return reminded1h;
    }

    public void setReminded1h(boolean reminded1h) {
        this.reminded1h = reminded1h;
    }
}