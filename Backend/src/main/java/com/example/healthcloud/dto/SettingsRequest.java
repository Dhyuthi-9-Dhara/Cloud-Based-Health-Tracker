package com.example.healthcloud.dto;

public class SettingsRequest {
    private boolean emailNotifications;
    private boolean smsNotifications;
    private boolean whatsappNotifications;
    private boolean inAppNotifications;
    private boolean darkMode;
    private boolean privacyProfileVisible;
    private int sessionTimeoutMin;
    private boolean twoFactorAuth;

    public SettingsRequest() {
    }

    public SettingsRequest(boolean emailNotifications, boolean smsNotifications, boolean whatsappNotifications, 
                           boolean inAppNotifications, boolean darkMode, boolean privacyProfileVisible, 
                           int sessionTimeoutMin, boolean twoFactorAuth) {
        this.emailNotifications = emailNotifications;
        this.smsNotifications = smsNotifications;
        this.whatsappNotifications = whatsappNotifications;
        this.inAppNotifications = inAppNotifications;
        this.darkMode = darkMode;
        this.privacyProfileVisible = privacyProfileVisible;
        this.sessionTimeoutMin = sessionTimeoutMin;
        this.twoFactorAuth = twoFactorAuth;
    }

    // Getters and Setters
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
