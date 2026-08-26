package com.example.healthcloud.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.example.healthcloud.entity.Appointment;
import com.example.healthcloud.repository.AppointmentRepository;

/**
 * Runs every 15 minutes. Unlike NotificationDispatchService (event-based -
 * "X just happened, notify now"), this is TIME-based - it periodically asks
 * "what's coming up / what's overdue?" and fires reminders.
 *
 * NOTE: Appointment currently has no linked Doctor account - only
 * doctorName (a plain string) and user (the patient). So every reminder
 * here goes to the patient. Once/if you add a real Doctor entity, the
 * missed-appointment case below is the one to also notify the doctor on.
 *
 * MedicalReport reminders are left out until that entity is confirmed -
 * paste MedicalReport.java and I'll add checkReportReminders() back in
 * to match its real fields.
 */
@Service
public class ReminderSchedulerService {

    private final AppointmentRepository appointmentRepository;
    private final NotificationDispatchService dispatchService;

    @Autowired
    public ReminderSchedulerService(
            AppointmentRepository appointmentRepository,
            NotificationDispatchService dispatchService) {
        this.appointmentRepository = appointmentRepository;
        this.dispatchService = dispatchService;
    }

    // Runs every 15 minutes.
    @Scheduled(fixedRate = 15 * 60 * 1000)
    public void runReminderSweep() {
        checkAppointmentReminders();
        checkMissedAppointments();
    }

    private void checkAppointmentReminders() {
        LocalDateTime now = LocalDateTime.now();

        // 24h-out reminder: appointments between 23h45m and 24h from now, not yet
        // reminded.
        List<Appointment> due24h = appointmentRepository
                .findByStatusAndReminded24hFalseAndAppointmentTimeBetween(
                        "SCHEDULED", now.plusHours(23).plusMinutes(45), now.plusHours(24));

        for (Appointment appt : due24h) {
            String patientId = appt.getUser().getId().toString();
            String summary = "Appointment with " + appt.getDoctorName() + " on " + appt.getAppointmentTime();
            dispatchService.dispatchAppointmentReminder(patientId, summary, false);
            appt.setReminded24h(true);
            appointmentRepository.save(appt);
        }

        // 1h-out final reminder: appointments between 45min and 1h15min from now, not
        // yet reminded.
        List<Appointment> due1h = appointmentRepository
                .findByStatusAndReminded1hFalseAndAppointmentTimeBetween(
                        "SCHEDULED", now.plusMinutes(45), now.plusHours(1).plusMinutes(15));

        for (Appointment appt : due1h) {
            String patientId = appt.getUser().getId().toString();
            String summary = "Your appointment with " + appt.getDoctorName() + " starts at "
                    + appt.getAppointmentTime();
            dispatchService.dispatchAppointmentReminder(patientId, summary, true);
            appt.setReminded1h(true);
            appointmentRepository.save(appt);
        }
    }

    private void checkMissedAppointments() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(30);

        // Still "SCHEDULED" but the appointment time was more than 30 min ago.
        List<Appointment> missed = appointmentRepository
                .findByStatusAndAppointmentTimeBefore("SCHEDULED", cutoff);

        for (Appointment appt : missed) {
            String patientId = appt.getUser().getId().toString();
            String summary = "You missed your appointment with " + appt.getDoctorName()
                    + " scheduled for " + appt.getAppointmentTime();
            dispatchService.dispatchMissedAppointment(patientId, summary);
            appt.setStatus("MISSED");
            appointmentRepository.save(appt);
        }
    }
}
