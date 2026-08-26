package com.example.healthcloud.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.healthcloud.entity.MedicalReport;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.MedicalReportRepository;
import com.example.healthcloud.repository.UserRepository;

@Service
@Transactional
public class MedicalReportService {

        private final MedicalReportRepository medicalReportRepository;
        private final UserRepository userRepository;
        private final SupabaseStorageService storageService;

        public MedicalReportService(
                        MedicalReportRepository medicalReportRepository,
                        UserRepository userRepository,
                        SupabaseStorageService storageService) {

                this.medicalReportRepository = medicalReportRepository;
                this.userRepository = userRepository;
                this.storageService = storageService;
        }

        // Get reports by username
        public List<MedicalReport> getReportsByUsername(String username) {

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User not found: " + username));

                return medicalReportRepository.findByUserId(user.getId());
        }

        // Get report by ID
        public MedicalReport getReportById(Long id) {

                return medicalReportRepository.findById(id)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "Medical report not found with id: " + id));
        }

        // Create report
        public MedicalReport createReport(
                        MedicalReport report,
                        String username) {

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User not found: " + username));

                // Store the user's own numeric id
                // in medical_reports.user_id
                report.setUserId(user.getId());

                return medicalReportRepository.save(report);
        }

        // Update report
        public MedicalReport updateReport(
                        Long id,
                        MedicalReport reportDetails) {

                MedicalReport report = getReportById(id);

                report.setReportName(reportDetails.getReportName());
                report.setLaboratoryName(reportDetails.getLaboratoryName());
                report.setTestDate(reportDetails.getTestDate());
                report.setResultStatus(reportDetails.getResultStatus());
                report.setNotes(reportDetails.getNotes());

                if (reportDetails.getAttachmentUrl() != null) {
                        report.setAttachmentUrl(
                                        reportDetails.getAttachmentUrl());
                }

                return medicalReportRepository.save(report);
        }

        // Delete report
        public void deleteReport(Long id) {

                MedicalReport report = getReportById(id);

                // Delete file from Supabase Storage
                if (report.getAttachmentUrl() != null
                                && !report.getAttachmentUrl().startsWith("http://")
                                && !report.getAttachmentUrl().startsWith("https://")) {

                        storageService.deleteFile(
                                        report.getAttachmentUrl());
                }

                // Delete database record
                medicalReportRepository.delete(report);
        }
}