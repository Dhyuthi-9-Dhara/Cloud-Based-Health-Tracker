package com.example.healthcloud.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.healthcloud.entity.Appointment;
import com.example.healthcloud.entity.Consultation;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.AppointmentRepository;
import com.example.healthcloud.repository.ConsultationRepository;

@Service
@Transactional
public class ConsultationService {

    private final ConsultationRepository consultationRepository;
    private final AppointmentRepository appointmentRepository;

    public ConsultationService(
            ConsultationRepository consultationRepository,
            AppointmentRepository appointmentRepository) {

        this.consultationRepository = consultationRepository;
        this.appointmentRepository = appointmentRepository;
    }

    // =========================================================
    // START CONSULTATION
    // =========================================================

    public Consultation startConsultation(Long appointmentId) {

        // Find appointment
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Appointment not found with id: "
                                + appointmentId));

        // Check whether consultation already exists
        Optional<Consultation> existingConsultation = consultationRepository.findByAppointmentId(
                appointmentId);

        if (existingConsultation.isPresent()) {
            return existingConsultation.get();
        }

        // Create new consultation
        Consultation consultation = new Consultation();

        consultation.setAppointment(appointment);

        // Empty values initially.
        // Doctor will fill these when completing
        // the consultation.
        consultation.setDiagnosis("");
        consultation.setPrescription("");
        consultation.setMedicines("");
        consultation.setNotes("");
        consultation.setFollowUpDays(5);

        return consultationRepository.save(
                consultation);
    }

    // =========================================================
    // GET CONSULTATION BY CONSULTATION ID
    // =========================================================

    @Transactional(readOnly = true)
    public Consultation getConsultationById(
            Long consultationId) {

        return consultationRepository
                .findById(consultationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Consultation not found with id: "
                                + consultationId));
    }

    // =========================================================
    // GET CONSULTATION BY APPOINTMENT ID
    // =========================================================

    @Transactional(readOnly = true)
    public Consultation getConsultationByAppointmentId(
            Long appointmentId) {

        return consultationRepository
                .findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Consultation not available for appointment id: "
                                + appointmentId));
    }

    // =========================================================
    // COMPLETE CONSULTATION
    // =========================================================

    public Consultation completeConsultation(
            Long appointmentId,
            Consultation consultationData) {

        // Find appointment
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Appointment not found with id: "
                                + appointmentId));

        // Find the existing consultation.
        // IMPORTANT:
        // Do not create a new consultation here.
        Consultation existingConsultation = consultationRepository
                .findByAppointmentId(appointmentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Consultation not found for appointment id: "
                                + appointmentId));

        // Update existing consultation
        existingConsultation.setAppointment(
                appointment);

        existingConsultation.setDiagnosis(
                consultationData.getDiagnosis());

        existingConsultation.setPrescription(
                consultationData.getPrescription());

        existingConsultation.setMedicines(
                consultationData.getMedicines());

        existingConsultation.setNotes(
                consultationData.getNotes());

        existingConsultation.setFollowUpDays(
                consultationData.getFollowUpDays());

        // Save updated consultation
        Consultation savedConsultation = consultationRepository.save(
                existingConsultation);

        // Mark appointment as completed
        appointment.setStatus("COMPLETED");

        appointmentRepository.save(appointment);

        return savedConsultation;
    }
}