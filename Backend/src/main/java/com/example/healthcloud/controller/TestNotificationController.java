package com.example.healthcloud.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.service.NotificationDispatchConfig.Severity;
import com.example.healthcloud.service.NotificationDispatchService;

/**
 * TEMPORARY test-only controller to manually trigger a notification dispatch
 * and confirm Email / SMS / WhatsApp actually send. Delete this file once
 * you've verified everything works end-to-end -- it should not ship to
 * production since it lets anyone fire notifications at any user id.
 *
 * Example usage (replace the userId with a real user's userUid from your
 * users table):
 *
 * http://localhost:8081/api/test/notify?userId=<some-user-uid>&severity=CRITICAL
 *
 * CRITICAL fans out to IN_APP + SMS + WHATSAPP + EMAIL, so that's the
 * fastest way to test all three external channels in one call.
 */
@RestController
public class TestNotificationController {

    @Autowired
    private NotificationDispatchService notificationDispatchService;

    @GetMapping("/api/test/notify")
    public ResponseEntity<String> testNotify(
            @RequestParam String userId,
            @RequestParam(defaultValue = "CRITICAL") Severity severity) {

        notificationDispatchService.dispatch(
                userId,
                "Test Notification",
                "This is a test message sent at " + java.time.LocalDateTime.now(),
                severity,
                "info");

        return ResponseEntity.ok("Dispatch triggered for user " + userId
                + " with severity " + severity
                + ". Check your email inbox / phone / WhatsApp and the Notifications page.");
    }
}
