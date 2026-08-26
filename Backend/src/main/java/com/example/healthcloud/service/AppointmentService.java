package com.example.healthcloud.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.healthcloud.entity.Appointment;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.AppointmentRepository;
import com.example.healthcloud.repository.UserRepository;
import com.example.healthcloud.service.NotificationDispatchConfig.Severity;

@Service
@Transactional
public class AppointmentService {

        private final AppointmentRepository appointmentRepository;
        private final UserRepository userRepository;
        private final NotificationDispatchService dispatchService;

        public AppointmentService(
                        AppointmentRepository appointmentRepository,
                        UserRepository userRepository,
                        NotificationDispatchService dispatchService) {

                this.appointmentRepository = appointmentRepository;
                this.userRepository = userRepository;
                this.dispatchService = dispatchService;
        }

        // =========================
        // Patient Dashboard
        // =========================
        public List<Appointment> getAppointmentsByUsername(String username) {

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User not found: " + username));

                return appointmentRepository.findByUserId(user.getId());
        }

        // =========================
        // Doctor Dashboard
        // =========================
        public List<Appointment> getAppointmentsByDoctor(String username) {

                User doctor = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Doctor not found: " + username));

                return appointmentRepository.findByDoctorName(doctor.getUsername());
        }

        // =========================
        // Get appointment by ID
        // =========================
        public Appointment getAppointmentById(Long id) {

                return appointmentRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Appointment not found with id: " + id));
        }

        // =========================
        // Create appointment
        // =========================
        public Appointment createAppointment(
                        Appointment appointment,
                        String username) {

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User not found: " + username));

                appointment.setUser(user);

                Appointment saved = appointmentRepository.save(appointment);

                // Notify patient
                try {
                        String summary = "Appointment with Dr. " + saved.getDoctorName()
                                        + " on " + saved.getAppointmentTime();

                        dispatchService.dispatch(
                                        user.getId().toString(),
                                        "Appointment Confirmed",
                                        summary,
                                        Severity.NORMAL,
                                        "success");

                } catch (Exception e) {
                        System.err.println(
                                        "Failed to dispatch appointment-booked notification: "
                                                        + e.getMessage());
                }

                return saved;
        }

        // =========================
        // Update appointment
        // =========================
        public Appointment updateAppointment(
                        Long id,
                        Appointment appointmentDetails) {

                Appointment appointment = getAppointmentById(id);

                appointment.setDoctorName(
                                appointmentDetails.getDoctorName());
                appointment.setAppointmentTime(
                                appointmentDetails.getAppointmentTime());
                appointment.setReason(
                                appointmentDetails.getReason());
                appointment.setStatus(
                                appointmentDetails.getStatus());
                appointment.setConsultationType(
                                appointmentDetails.getConsultationType());

                return appointmentRepository.save(appointment);
        }

        // =========================
        // Approve appointment
        // =========================
        public Appointment approveAppointment(Long id) {

                Appointment appointment = getAppointmentById(id);

                appointment.setStatus("APPROVED");

                return appointmentRepository.save(appointment);
        }

        // =========================
        // Delete appointment
        // =========================
        public void deleteAppointment(Long id) {

                Appointment appointment = getAppointmentById(id);

                appointmentRepository.delete(appointment);
        }
}