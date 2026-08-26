package com.example.healthcloud.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "user_settings")
public class UserSettings {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false, unique = true)
    private String userId;

    @Column(name = "email_notifications", nullable = false)
    private boolean emailNotifications;

    @Column(name = "sms_notifications", nullable = false)
    private boolean smsNotifications;

    @Column(name = "whatsapp_notifications", nullable = false)
    private boolean whatsappNotifications;

    @Column(name = "in_app_notifications", nullable = false)
    private boolean inAppNotifications;

    @Column(name = "dark_mode", nullable = false)
    private boolean darkMode;

    @Column(name = "privacy_profile_visible", nullable = false)
    private boolean privacyProfileVisible;

    @Column(name = "session_timeout_min", nullable = false)
    private int sessionTimeoutMin;

    @Column(name = "two_factor_auth", nullable = false)
    private boolean twoFactorAuth;

    public UserSettings() {
        // Defaults
        this.emailNotifications = true;
        this.smsNotifications = false;
        this.whatsappNotifications = true;
        this.inAppNotifications = true;
        this.darkMode = true;
        this.privacyProfileVisible = true;
        this.sessionTimeoutMin = 30;
        this.twoFactorAuth = false;
    }

    public UserSettings(String userId) {
        this();
        this.userId = userId;
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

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
