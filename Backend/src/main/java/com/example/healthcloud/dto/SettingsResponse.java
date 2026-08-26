package com.example.healthcloud.dto;

import com.example.healthcloud.entity.UserSettings;

public class SettingsResponse {
    private String userId;
    private boolean emailNotifications;
    private boolean smsNotifications;
    private boolean whatsappNotifications;
    private boolean inAppNotifications;
    private boolean darkMode;
    private boolean privacyProfileVisible;
    private int sessionTimeoutMin;
    private boolean twoFactorAuth;

    public SettingsResponse() {
    }

    public SettingsResponse(UserSettings settings) {
        this.userId = settings.getUserId();
        this.emailNotifications = settings.isEmailNotifications();
        this.smsNotifications = settings.isSmsNotifications();
        this.whatsappNotifications = settings.isWhatsappNotifications();
        this.inAppNotifications = settings.isInAppNotifications();
        this.darkMode = settings.isDarkMode();
        this.privacyProfileVisible = settings.isPrivacyProfileVisible();
        this.sessionTimeoutMin = settings.getSessionTimeoutMin();
        this.twoFactorAuth = settings.isTwoFactorAuth();
    }

    // Getters and Setters
    public String getUserId() {
        return userId;
    }

    public void setUserId(String userId) {
        this.userId = userId;
    }

    public boolean isEmailNotifications() {
        return emailNotifications;
    }

    public void setEmailNotifications(boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }

    public boolean isSmsNotifications() {
        return smsNotifications;
    }

    public void setSmsNotifications(boolean smsNotifications) {
        this.smsNotifications = smsNotifications;
    }

    public boolean isWhatsappNotifications() {
        return whatsappNotifications;
    }

    public void setWhatsappNotifications(boolean whatsappNotifications) {
        this.whatsappNotifications = whatsappNotifications;
    }

    public boolean isInAppNotifications() {
        return inAppNotifications;
    }

    public void setInAppNotifications(boolean inAppNotifications) {
        this.inAppNotifications = inAppNotifications;
    }

    public boolean isDarkMode() {
        return darkMode;
    }

    public void setDarkMode(boolean darkMode) {
        this.darkMode = darkMode;
    }

    public boolean isPrivacyProfileVisible() {
        return privacyProfileVisible;
    }

    public void setPrivacyProfileVisible(boolean privacyProfileVisible) {
        this.privacyProfileVisible = privacyProfileVisible;
    }

    public int getSessionTimeoutMin() {
        return sessionTimeoutMin;
    }

    public void setSessionTimeoutMin(int sessionTimeoutMin) {
        this.sessionTimeoutMin = sessionTimeoutMin;
    }

    public boolean isTwoFactorAuth() {
        return twoFactorAuth;
    }

    public void setTwoFactorAuth(boolean twoFactorAuth) {
        this.twoFactorAuth = twoFactorAuth;
    }
}
