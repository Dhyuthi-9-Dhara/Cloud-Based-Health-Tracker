package com.example.healthcloud.service;

import java.util.List;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.healthcloud.dto.NotificationRequest;
import com.example.healthcloud.entity.User;
import com.example.healthcloud.repository.UserRepository;
import com.example.healthcloud.service.NotificationDispatchConfig.Severity;

/**
 * Sits in front of NotificationService. Callers describe WHAT happened
 * (trigger + severity), this decides WHICH channels to fan out to, creates
 * one Notification row per channel via
 * NotificationService.createNotification(...),
 * and — for SMS / WHATSAPP / EMAIL channels — also fires the actual external
 * send via Twilio / JavaMailSender.
 *
 * External sending is best-effort: if Twilio or SMTP fails, the in-app
 * notification row still exists and the user still sees it in
 * Notifications.jsx.
 * We never let an external provider failure roll back or block the DB write.
 */
@Service
public class NotificationDispatchService {

    private final NotificationService notificationService;
    private final UserRepository userRepository;
    private final EmailSenderService emailSenderService;
    private final SmsSenderService smsSenderService;
    private final WhatsAppSenderService whatsAppSenderService;

    @Autowired
    public NotificationDispatchService(NotificationService notificationService,
            UserRepository userRepository,
            EmailSenderService emailSenderService,
            SmsSenderService smsSenderService,
            WhatsAppSenderService whatsAppSenderService) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.emailSenderService = emailSenderService;
        this.smsSenderService = smsSenderService;
        this.whatsAppSenderService = whatsAppSenderService;
    }

    /**
     * Generic entry point for EVENT-based triggers (something just happened):
     * new appointment booked, abnormal vitals submitted, new message, etc.
     *
     * @param userId   recipient (patient OR doctor id — same table either way)
     * @param title    short title, e.g. "Abnormal BP Reading"
     * @param message  body text shown in the notification card
     * @param severity NORMAL / URGENT / CRITICAL — decides channel fan-out
     * @param type     "success" | "warning" | "info" — matches Notifications.jsx
     *                 getTypeIcon()
     */
    public void dispatch(String userId, String title, String message, Severity severity, String type) {
        List<String> channels = NotificationDispatchConfig.channelsFor(severity);

        for (String channel : channels) {
            NotificationRequest request = new NotificationRequest();
            request.setUserId(userId);
            request.setTitle(title);
            request.setMessage(message);
            request.setChannel(channel);
            request.setType(type);
            notificationService.createNotification(request);

            try {
                sendExternal(channel, userId, title, message);
            } catch (Exception e) {
                // Deliberately swallowed (after logging): a Twilio/SMTP failure
                // must never stop the in-app notification from having been saved.
                System.err.println("Failed to send " + channel + " notification to user "
                        + userId + ": " + e.getMessage());
            }
        }
    }

    private void sendExternal(String channel, String userId, String title, String message) {
        if ("IN_APP".equals(channel)) {
            return; // already handled by createNotification above
        }

        User user = resolveUser(userId);
        if (user == null) {
            System.err.println("Cannot send " + channel + " notification: no user found for id " + userId);
            return;
        }

        switch (channel) {
            case "EMAIL" -> emailSenderService.sendEmail(user.getEmail(), title, message);
            case "SMS" -> smsSenderService.sendSms(user.getPhoneNumber(), message);
            case "WHATSAPP" -> whatsAppSenderService.sendWhatsApp(user.getPhoneNumber(), message);
            default -> System.err.println("Unknown channel: " + channel);
        }
    }

    // ASSUMPTION: userId here is the Supabase Auth UUID (User.userUid), not the
    // numeric User.id primary key. Falls back to numeric id if it's not a valid
    // UUID. If your callers always pass the numeric id, simplify this to just
    // userRepository.findById(Long.parseLong(userId)).
    private User resolveUser(String userId) {
        try {
            UUID uuid = UUID.fromString(userId);
            return userRepository.findByUserUid(uuid).orElse(null);
        } catch (IllegalArgumentException e) {
            try {
                return userRepository.findById(Long.parseLong(userId)).orElse(null);
            } catch (NumberFormatException ex) {
                return null;
            }
        }
    }

    // ---- Convenience wrappers for the common triggers we mapped out ----
    // (unchanged from before — still just call dispatch())

    public void dispatchAbnormalVitals(String patientId, String doctorId, double systolic, double diastolic) {
        Severity severity = NotificationDispatchConfig.severityForBloodPressure(systolic, diastolic);
        String message = String.format("Patient reading %.0f/%.0f — above normal threshold", systolic, diastolic);

        // Doctor gets notified for anything urgent or above; patient always sees it
        // in-app.
        if (severity != Severity.NORMAL) {
            dispatch(doctorId, "Abnormal BP Reading", message, severity, "warning");
        }
        dispatch(patientId, "Your BP Reading", message, Severity.NORMAL, "info");
    }

    public void dispatchAppointmentBooked(String patientId, String doctorId, String appointmentSummary) {
        dispatch(patientId, "Appointment Confirmed", appointmentSummary, Severity.NORMAL, "success");
        dispatch(doctorId, "New Appointment Booked", appointmentSummary, Severity.NORMAL, "info");
    }

    public void dispatchAppointmentReminder(String userId, String summary, boolean isFinalReminder) {
        Severity severity = isFinalReminder ? Severity.URGENT : Severity.NORMAL;
        dispatch(userId, isFinalReminder ? "Appointment Starting Soon" : "Upcoming Appointment", summary, severity,
                "info");
    }

    public void dispatchMissedAppointment(String doctorId, String summary) {
        dispatch(doctorId, "Missed Appointment", summary, Severity.URGENT, "warning");
    }

    public void dispatchReportReady(String patientId, String summary) {
        dispatch(patientId, "Report Ready", summary, Severity.NORMAL, "success");
    }

    public void dispatchUnreadReportReminder(String patientId, String summary) {
        dispatch(patientId, "Unread Report", summary, Severity.NORMAL, "info");
    }

    public void dispatchReportReviewPending(String doctorId, String summary) {
        dispatch(doctorId, "Report Awaiting Review", summary, Severity.URGENT, "warning");
    }
}
