package com.example.healthcloud.repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.healthcloud.entity.Appointment;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

        // Patient appointments
        List<Appointment> findByUserId(Long userId);

        // Doctor appointments
        List<Appointment> findByDoctorName(String doctorName);

        // ReminderSchedulerService
        List<Appointment> findByStatusAndReminded24hFalseAndAppointmentTimeBetween(
                        String status, LocalDateTime from, LocalDateTime to);

        List<Appointment> findByStatusAndReminded1hFalseAndAppointmentTimeBetween(
                        String status, LocalDateTime from, LocalDateTime to);

        List<Appointment> findByStatusAndAppointmentTimeBefore(
                        String status, LocalDateTime before);
}