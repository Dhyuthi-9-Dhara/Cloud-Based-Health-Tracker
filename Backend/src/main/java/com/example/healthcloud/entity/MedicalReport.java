package com.example.healthcloud.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "medical_reports")
public class MedicalReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "report_name", nullable = false)
    private String reportName;

    @Column(name = "laboratory_name")
    private String laboratoryName;

    @Column(name = "test_date")
    private LocalDateTime testDate;

    @Column(name = "result_status")
    private String resultStatus;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "attachment_url")
    private String attachmentUrl;

    @Column(name = "uploaded_at")
    private LocalDateTime uploadedAt;

    public MedicalReport() {
    }

    public MedicalReport(Long id, Long userId, String reportName,
            String laboratoryName, LocalDateTime testDate,
            String resultStatus, String notes,
            String attachmentUrl, LocalDateTime uploadedAt) {
        this.id = id;
        this.userId = userId;
        this.reportName = reportName;
        this.laboratoryName = laboratoryName;
        this.testDate = testDate;
        this.resultStatus = resultStatus;
        this.notes = notes;
        this.attachmentUrl = attachmentUrl;
        this.uploadedAt = uploadedAt;
    }

    @PrePersist
    public void prePersist() {
        if (uploadedAt == null) {
            uploadedAt = LocalDateTime.now();
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getUserId() {
        return userId;
    }

    public void setUserId(Long userId) {
        this.userId = userId;
    }

    public String getReportName() {
        return reportName;
    }

    public void setReportName(String reportName) {
        this.reportName = reportName;
    }

    public String getLaboratoryName() {
        return laboratoryName;
    }

    public void setLaboratoryName(String laboratoryName) {
        this.laboratoryName = laboratoryName;
    }

    public LocalDateTime getTestDate() {
        return testDate;
    }

    public void setTestDate(LocalDateTime testDate) {
        this.testDate = testDate;
    }

    public String getResultStatus() {
        return resultStatus;
    }

    public void setResultStatus(String resultStatus) {
        this.resultStatus = resultStatus;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    public String getAttachmentUrl() {
        return attachmentUrl;
    }

    public void setAttachmentUrl(String attachmentUrl) {
        this.attachmentUrl = attachmentUrl;
    }

    public LocalDateTime getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(LocalDateTime uploadedAt) {
        this.uploadedAt = uploadedAt;
    }
}