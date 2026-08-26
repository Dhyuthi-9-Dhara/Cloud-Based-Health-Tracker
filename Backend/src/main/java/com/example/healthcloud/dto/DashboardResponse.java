package com.example.healthcloud.dto;

import java.time.LocalDateTime;

public class DashboardResponse {

    private String username;

    private long totalHealthRecords;
    private long totalAppointments;
    private long totalMedicalReports;

    // Latest health vitals
    private Double weight;
    private Double height;
    private Integer heartRate;
    private Integer bloodPressureSystolic;
    private Integer bloodPressureDiastolic;
    private String bloodGroup;
    private Integer sugarLevel;
    private LocalDateTime lastRecordedAt;

    public DashboardResponse() {
    }

    public DashboardResponse(String username,
            long totalHealthRecords,
            long totalAppointments,
            long totalMedicalReports,
            Double weight,
            Double height,
            Integer heartRate,
            Integer bloodPressureSystolic,
            Integer bloodPressureDiastolic,
            String bloodGroup,
            Integer sugarLevel,
            LocalDateTime lastRecordedAt) {

        this.username = username;
        this.totalHealthRecords = totalHealthRecords;
        this.totalAppointments = totalAppointments;
        this.totalMedicalReports = totalMedicalReports;

        this.weight = weight;
        this.height = height;
        this.heartRate = heartRate;
        this.bloodPressureSystolic = bloodPressureSystolic;
        this.bloodPressureDiastolic = bloodPressureDiastolic;
        this.bloodGroup = bloodGroup;
        this.sugarLevel = sugarLevel;
        this.lastRecordedAt = lastRecordedAt;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public long getTotalHealthRecords() {
        return totalHealthRecords;
    }

    public void setTotalHealthRecords(long totalHealthRecords) {
        this.totalHealthRecords = totalHealthRecords;
    }

    public long getTotalAppointments() {
        return totalAppointments;
    }

    public void setTotalAppointments(long totalAppointments) {
        this.totalAppointments = totalAppointments;
    }

    public long getTotalMedicalReports() {
        return totalMedicalReports;
    }

    public void setTotalMedicalReports(long totalMedicalReports) {
        this.totalMedicalReports = totalMedicalReports;
    }

    public Double getWeight() {
        return weight;
    }

    public void setWeight(Double weight) {
        this.weight = weight;
    }

    public Double getHeight() {
        return height;
    }

    public void setHeight(Double height) {
        this.height = height;
    }

    public Integer getHeartRate() {
        return heartRate;
    }

    public void setHeartRate(Integer heartRate) {
        this.heartRate = heartRate;
    }

    public Integer getBloodPressureSystolic() {
        return bloodPressureSystolic;
    }

    public void setBloodPressureSystolic(Integer bloodPressureSystolic) {
        this.bloodPressureSystolic = bloodPressureSystolic;
    }

    public Integer getBloodPressureDiastolic() {
        return bloodPressureDiastolic;
    }

    public void setBloodPressureDiastolic(Integer bloodPressureDiastolic) {
        this.bloodPressureDiastolic = bloodPressureDiastolic;
    }

    public String getBloodGroup() {
        return bloodGroup;
    }

    public void setBloodGroup(String bloodGroup) {
        this.bloodGroup = bloodGroup;
    }

    public Integer getSugarLevel() {
        return sugarLevel;
    }

    public void setSugarLevel(Integer sugarLevel) {
        this.sugarLevel = sugarLevel;
    }

    public LocalDateTime getLastRecordedAt() {
        return lastRecordedAt;
    }

    public void setLastRecordedAt(LocalDateTime lastRecordedAt) {
        this.lastRecordedAt = lastRecordedAt;
    }
}