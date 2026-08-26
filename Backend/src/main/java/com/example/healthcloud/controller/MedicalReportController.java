package com.example.healthcloud.controller;

import com.example.healthcloud.entity.MedicalReport;
import com.example.healthcloud.service.MedicalReportService;
import com.example.healthcloud.service.SupabaseStorageService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@RestController
@RequestMapping("/api/reports")
@CrossOrigin(origins = "http://localhost:5173")
public class MedicalReportController {

    private final MedicalReportService medicalReportService;
    private final SupabaseStorageService storageService;

    public MedicalReportController(
            MedicalReportService medicalReportService,
            SupabaseStorageService storageService) {

        this.medicalReportService = medicalReportService;
        this.storageService = storageService;
    }

    // Get reports by username
    @GetMapping
    public ResponseEntity<List<MedicalReport>> getMyReports(
            @RequestParam("username") String username) {

        return ResponseEntity.ok(
                medicalReportService.getReportsByUsername(username)
        );
    }

    // Get report by ID
    @GetMapping("/{id}")
    public ResponseEntity<MedicalReport> getReportById(
            @PathVariable("id") Long id) {

        return ResponseEntity.ok(
                medicalReportService.getReportById(id)
        );
    }

    // Create report directly from JSON
    @PostMapping
    public ResponseEntity<MedicalReport> createReport(
            @RequestBody MedicalReport report,
            @RequestParam("username") String username) {

        MedicalReport savedReport =
                medicalReportService.createReport(report, username);

        return new ResponseEntity<>(
                savedReport,
                HttpStatus.CREATED
        );
    }

    // Upload report file and save metadata
    @PostMapping(
            value = "/upload",
            consumes = "multipart/form-data"
    )
    public ResponseEntity<MedicalReport> uploadReport(
            @RequestParam("file") MultipartFile file,
            @RequestParam("reportName") String reportName,
            @RequestParam(
                    value = "laboratoryName",
                    required = false
            ) String laboratoryName,
            @RequestParam(
                    value = "notes",
                    required = false
            ) String notes,
            @RequestParam("username") String username)
            throws IOException {

        // Upload file to Supabase Storage
        String fileUrl = storageService.uploadFile(file);

        // Create MedicalReport object
        MedicalReport report = new MedicalReport();

        report.setReportName(reportName);
        report.setLaboratoryName(laboratoryName);
        report.setNotes(notes);
        report.setAttachmentUrl(fileUrl);

        // Save report and associate it with
        // the user's Supabase Auth UUID
        MedicalReport savedReport =
                medicalReportService.createReport(
                        report,
                        username
                );

        return new ResponseEntity<>(
                savedReport,
                HttpStatus.CREATED
        );
    }

    // Update report
    @PutMapping("/{id}")
    public ResponseEntity<MedicalReport> updateReport(
            @PathVariable("id") Long id,
            @RequestBody MedicalReport reportDetails) {

        MedicalReport updatedReport =
                medicalReportService.updateReport(
                        id,
                        reportDetails
                );

        return ResponseEntity.ok(updatedReport);
    }

    // Delete report
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReport(
            @PathVariable("id") Long id) {

        medicalReportService.deleteReport(id);

        return ResponseEntity.noContent().build();
    }
}
