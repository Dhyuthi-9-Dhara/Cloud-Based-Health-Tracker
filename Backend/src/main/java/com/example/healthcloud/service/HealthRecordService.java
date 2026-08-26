package com.example.healthcloud.service;

import com.example.healthcloud.entity.HealthRecord;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.HealthRecordRepository;
import com.example.healthcloud.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class HealthRecordService {


private final HealthRecordRepository healthRecordRepository;
private final UserRepository userRepository;

public HealthRecordService(HealthRecordRepository healthRecordRepository,
                           UserRepository userRepository) {
    this.healthRecordRepository = healthRecordRepository;
    this.userRepository = userRepository;
}

// Get records by logged-in username
public List<HealthRecord> getRecordsByUsername(String username) {

    User user = userRepository.findByUsername(username)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "User not found: " + username
                    ));

    return healthRecordRepository.findByUserId(user.getId());
}

// Get record by ID
public HealthRecord getRecordById(Long id) {

    return healthRecordRepository.findById(id)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "Health record not found with id: " + id
                    ));
}

// Create record for logged-in user
public HealthRecord createRecord(HealthRecord record, String username) {

    User user = userRepository.findByUsername(username)
            .orElseThrow(() ->
                    new ResourceNotFoundException(
                            "User not found: " + username
                    ));

    record.setUser(user);

    return healthRecordRepository.save(record);
}

// Update record
public HealthRecord updateRecord(Long id, HealthRecord recordDetails) {

    HealthRecord record = getRecordById(id);

    record.setWeight(recordDetails.getWeight());
    record.setHeight(recordDetails.getHeight());
    record.setBloodPressureSystolic(recordDetails.getBloodPressureSystolic());
    record.setBloodPressureDiastolic(recordDetails.getBloodPressureDiastolic());
    record.setHeartRate(recordDetails.getHeartRate());
    record.setNotes(recordDetails.getNotes());

    if (recordDetails.getRecordedAt() != null) {
        record.setRecordedAt(recordDetails.getRecordedAt());
    }

    return healthRecordRepository.save(record);
}

// Delete record
public void deleteRecord(Long id) {

    HealthRecord record = getRecordById(id);

    healthRecordRepository.delete(record);
}

}
