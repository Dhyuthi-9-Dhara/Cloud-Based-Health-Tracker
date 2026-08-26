package com.example.healthcloud.controller;

import com.example.healthcloud.entity.HealthRecord;
import com.example.healthcloud.service.HealthRecordService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/health-records")
@CrossOrigin(origins = "http://localhost:5173")
public class HealthRecordController {

    private final HealthRecordService healthRecordService;

    public HealthRecordController(HealthRecordService healthRecordService) {
        this.healthRecordService = healthRecordService;
    }

    // Get records by username
    @GetMapping
    public ResponseEntity<List<HealthRecord>> getRecordsByUsername(
            @RequestParam String username) {

        List<HealthRecord> records = healthRecordService.getRecordsByUsername(username);
        return ResponseEntity.ok(records);
    }

    @GetMapping("/{id}")
    public ResponseEntity<HealthRecord> getRecordById(@PathVariable Long id) {
        HealthRecord record = healthRecordService.getRecordById(id);
        return ResponseEntity.ok(record);
    }

    // Create record for username
    @PostMapping
    public ResponseEntity<HealthRecord> createRecord(
            @RequestBody HealthRecord record,
            @RequestParam String username) {

        HealthRecord createdRecord = healthRecordService.createRecord(record, username);
        return new ResponseEntity<>(createdRecord, HttpStatus.CREATED);
    }

    @PutMapping("/{id}")
    public ResponseEntity<HealthRecord> updateRecord(
            @PathVariable Long id,
            @RequestBody HealthRecord recordDetails) {

        HealthRecord updatedRecord = healthRecordService.updateRecord(id, recordDetails);
        return ResponseEntity.ok(updatedRecord);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteRecord(@PathVariable Long id) {
        healthRecordService.deleteRecord(id);
        return ResponseEntity.noContent().build();
    }
}