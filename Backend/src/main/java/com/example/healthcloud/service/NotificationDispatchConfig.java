package com.example.healthcloud.service;

import java.util.List;
import java.util.Map;

/**
 * Central place that decides WHICH channels a notification goes out on,
 * based on how severe it is. Change the mapping here, not at each call site.
 *
 * NORMAL -> in-app only (email is batched/digest, not wired here yet)
 * URGENT -> in-app + sms
 * CRITICAL -> in-app + sms + whatsapp + email
 */
public class NotificationDispatchConfig {

    public enum Severity {
        NORMAL, URGENT, CRITICAL
    }

    private static final Map<Severity, List<String>> SEVERITY_CHANNEL_MAP = Map.of(
            Severity.NORMAL, List.of("IN_APP"),
            Severity.URGENT, List.of("IN_APP", "SMS"),
            Severity.CRITICAL, List.of("IN_APP", "SMS", "WHATSAPP", "EMAIL"));

    public static List<String> channelsFor(Severity severity) {
        return SEVERITY_CHANNEL_MAP.get(severity);
    }

    // Thresholds that decide severity for vitals-based triggers.
    // Keep these here (not scattered in service methods) so they're easy to tune
    // or later move to a per-patient override table.
    public static final double BP_SYSTOLIC_URGENT = 140.0;
    public static final double BP_DIASTOLIC_URGENT = 90.0;
    public static final double BP_SYSTOLIC_CRITICAL = 160.0;
    public static final double BP_DIASTOLIC_CRITICAL = 100.0;

    public static Severity severityForBloodPressure(double systolic, double diastolic) {
        if (systolic >= BP_SYSTOLIC_CRITICAL || diastolic >= BP_DIASTOLIC_CRITICAL) {
            return Severity.CRITICAL;
        }
        if (systolic >= BP_SYSTOLIC_URGENT || diastolic >= BP_DIASTOLIC_URGENT) {
            return Severity.URGENT;
        }
        return Severity.NORMAL;
    }
}