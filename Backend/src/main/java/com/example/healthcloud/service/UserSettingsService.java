package com.example.healthcloud.service;

import com.example.healthcloud.dto.SettingsRequest;
import com.example.healthcloud.dto.SettingsResponse;
import com.example.healthcloud.entity.UserSettings;
import com.example.healthcloud.repository.UserSettingsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserSettingsService {

    private final UserSettingsRepository settingsRepository;

    @Autowired
    public UserSettingsService(UserSettingsRepository settingsRepository) {
        this.settingsRepository = settingsRepository;
    }

    @Transactional
    public SettingsResponse getSettingsForUser(String userId) {
        UserSettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> {
                    UserSettings defaultSettings = new UserSettings(userId);
                    return settingsRepository.save(defaultSettings);
                });
        return new SettingsResponse(settings);
    }

    @Transactional
    public SettingsResponse updateSettings(String userId, SettingsRequest request) {
        UserSettings settings = settingsRepository.findByUserId(userId)
                .orElseGet(() -> new UserSettings(userId));

        settings.setEmailNotifications(request.isEmailNotifications());
        settings.setSmsNotifications(request.isSmsNotifications());
        settings.setWhatsappNotifications(request.isWhatsappNotifications());
        settings.setInAppNotifications(request.isInAppNotifications());
        settings.setDarkMode(request.isDarkMode());
        settings.setPrivacyProfileVisible(request.isPrivacyProfileVisible());
        settings.setSessionTimeoutMin(request.getSessionTimeoutMin());
        settings.setTwoFactorAuth(request.isTwoFactorAuth());

        UserSettings saved = settingsRepository.save(settings);
        return new SettingsResponse(saved);
    }
}
