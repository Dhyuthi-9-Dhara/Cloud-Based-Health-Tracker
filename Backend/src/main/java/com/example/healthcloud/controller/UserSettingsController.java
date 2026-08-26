package com.example.healthcloud.controller;

import com.example.healthcloud.dto.SettingsRequest;
import com.example.healthcloud.dto.SettingsResponse;
import com.example.healthcloud.service.UserSettingsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
@CrossOrigin(origins = "*")
public class UserSettingsController {

    private final UserSettingsService settingsService;

    @Autowired
    public UserSettingsController(UserSettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/{userId}")
    public ResponseEntity<SettingsResponse> getUserSettings(@PathVariable String userId) {
        SettingsResponse response = settingsService.getSettingsForUser(userId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}")
    public ResponseEntity<SettingsResponse> updateUserSettings(
            @PathVariable String userId,
            @RequestBody SettingsRequest request) {
        SettingsResponse response = settingsService.updateSettings(userId, request);
        return ResponseEntity.ok(response);
    }
}
