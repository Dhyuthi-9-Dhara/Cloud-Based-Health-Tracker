package com.example.healthcloud.service;

import java.util.Comparator;
import java.util.List;

import org.springframework.stereotype.Service;

import com.example.healthcloud.dto.DashboardResponse;
import com.example.healthcloud.entity.HealthRecord;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.AppointmentRepository;
import com.example.healthcloud.repository.HealthRecordRepository;
import com.example.healthcloud.repository.MedicalReportRepository;
import com.example.healthcloud.repository.UserRepository;

@Service
public class DashboardService {

        private final UserRepository userRepository;
        private final HealthRecordRepository healthRecordRepository;
        private final AppointmentRepository appointmentRepository;
        private final MedicalReportRepository medicalReportRepository;

        public DashboardService(UserRepository userRepository,
                        HealthRecordRepository healthRecordRepository,
                        AppointmentRepository appointmentRepository,
                        MedicalReportRepository medicalReportRepository) {
                this.userRepository = userRepository;
                this.healthRecordRepository = healthRecordRepository;
                this.appointmentRepository = appointmentRepository;
                this.medicalReportRepository = medicalReportRepository;
        }

        public DashboardResponse getDashboard(String username) {

                User user = userRepository.findByUsername(username)
                                .orElseThrow(() -> new ResourceNotFoundException(
                                                "User not found: " + username));

                DashboardResponse response = new DashboardResponse();

                response.setUsername(user.getUsername());

                List<HealthRecord> records = healthRecordRepository.findByUserId(user.getId());

                response.setTotalHealthRecords(records.size());

                response.setTotalAppointments(
                                appointmentRepository.findByUserId(user.getId()).size());

                response.setTotalMedicalReports(
                                medicalReportRepository.findByUserId(user.getId()).size());

                if (!records.isEmpty()) {

                        HealthRecord latest = records.stream()
                                        .max(Comparator.comparing(HealthRecord::getRecordedAt))
                                        .orElse(null);

                        if (latest != null) {
                                response.setWeight(latest.getWeight());
                                response.setHeight(latest.getHeight());
                                response.setHeartRate(latest.getHeartRate());
                                response.setBloodPressureSystolic(
                                                latest.getBloodPressureSystolic());
                                response.setBloodPressureDiastolic(
                                                latest.getBloodPressureDiastolic());
                                response.setBloodGroup(latest.getBloodGroup());
                                response.setSugarLevel(latest.getSugarLevel());
                                response.setLastRecordedAt(latest.getRecordedAt());
                        }
                }

                return response;
        }
}
