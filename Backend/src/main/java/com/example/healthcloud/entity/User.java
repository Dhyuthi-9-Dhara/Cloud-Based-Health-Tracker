package com.example.healthcloud.entity;

import java.util.List;
import java.util.UUID;

import com.fasterxml.jackson.annotation.JsonIgnore;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import jakarta.persistence.Transient;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Supabase Auth User UUID
    @Column(name = "user_uid", unique = true)
    private UUID userUid;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    @JsonIgnore
    private String password;

    // User role: PATIENT / DOCTOR / ADMIN
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role = Role.PATIENT;

    // Doctor specialization
    @Enumerated(EnumType.STRING)
    @Column(name = "specialization")
    private Specialization specialization;

    // Phone number for SMS / WhatsApp
    @Column(name = "phone_number")
    private String phoneNumber;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<HealthRecord> healthRecords;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore
    private List<Appointment> appointments;

    // =========================================================
    // DEFAULT CONSTRUCTOR
    // =========================================================

    public User() {
    }

    // =========================================================
    // ALL ARGS CONSTRUCTOR
    // =========================================================

    public User(
            Long id,
            UUID userUid,
            String username,
            String email,
            String password,
            Role role,
            Specialization specialization,
            String phoneNumber,
            List<HealthRecord> healthRecords,
            List<Appointment> appointments) {

        this.id = id;
        this.userUid = userUid;
        this.username = username;
        this.email = email;
        this.password = password;
        this.role = role;
        this.specialization = specialization;
        this.phoneNumber = phoneNumber;
        this.healthRecords = healthRecords;
        this.appointments = appointments;
    }

    // =========================================================
    // ID
    // =========================================================

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    // =========================================================
    // SUPABASE UUID
    // =========================================================

    public UUID getUserUid() {
        return userUid;
    }

    public void setUserUid(UUID userUid) {
        this.userUid = userUid;
    }

    // =========================================================
    // USERNAME
    // =========================================================

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    // =========================================================
    // EMAIL
    // =========================================================

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    // =========================================================
    // PASSWORD
    // =========================================================

    public String getPassword() {
        return password;
    }

    public void setPassword(String password) {
        this.password = password;
    }

    // =========================================================
    // ROLE
    // =========================================================

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    // =========================================================
    // SPECIALIZATION
    // =========================================================

    public Specialization getSpecialization() {
        return specialization;
    }

    public void setSpecialization(Specialization specialization) {
        this.specialization = specialization;
    }

    // =========================================================
    // PHONE NUMBER
    // =========================================================

    public String getPhoneNumber() {
        return phoneNumber;
    }

    public void setPhoneNumber(String phoneNumber) {
        this.phoneNumber = phoneNumber;
    }

    // =========================================================
    // HEALTH RECORDS
    // =========================================================

    public List<HealthRecord> getHealthRecords() {
        return healthRecords;
    }

    public void setHealthRecords(List<HealthRecord> healthRecords) {
        this.healthRecords = healthRecords;
    }

    // =========================================================
    // APPOINTMENTS
    // =========================================================

    public List<Appointment> getAppointments() {
        return appointments;
    }

    public void setAppointments(List<Appointment> appointments) {
        this.appointments = appointments;
    }

    // =========================================================
    // DISPLAY NAME FOR FRONTEND
    // =========================================================
    //
    // Example:
    // dr_pooja_deshmukh
    // becomes
    // Dr. Pooja Deshmukh
    //
    // This does NOT change the username stored in database.
    // =========================================================

    @Transient
    public String getDisplayName() {

        if (username == null || username.isBlank()) {
            return "Doctor";
        }

        String name = username;

        // Remove existing "dr_" prefix
        if (name.toLowerCase().startsWith("dr_")) {
            name = name.substring(3);
        }

        // Replace underscores with spaces
        name = name.replace("_", " ");

        // Capitalize each word
        String[] words = name.trim().split("\\s+");

        StringBuilder formattedName = new StringBuilder();

        for (String word : words) {

            if (word.isEmpty()) {
                continue;
            }

            formattedName.append(
                    Character.toUpperCase(word.charAt(0)));

            if (word.length() > 1) {
                formattedName.append(
                        word.substring(1).toLowerCase());
            }

            formattedName.append(" ");
        }

        return "Dr. " + formattedName.toString().trim();
    }
}