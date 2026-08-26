package com.example.healthcloud.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import com.twilio.Twilio;
import com.twilio.rest.api.v2010.account.Message;
import com.twilio.type.PhoneNumber;
import jakarta.annotation.PostConstruct;

@Service
public class WhatsAppSenderService {

    @Value("${twilio.account.sid}")
    private String accountSid;

    @Value("${twilio.auth.token}")
    private String authToken;

    // e.g. whatsapp:+14155238886 (Twilio's sandbox number until you apply
    // for a production WhatsApp sender)
    @Value("${twilio.whatsapp.number}")
    private String fromWhatsAppNumber;

    @PostConstruct
    public void init() {
        // Safe to call again even though SmsSenderService also calls Twilio.init —
        // it's just re-setting the same static credentials.
        Twilio.init(accountSid, authToken);
    }

    public void sendWhatsApp(String toPhoneNumber, String messageBody) {
        if (toPhoneNumber == null || toPhoneNumber.isBlank()) {
            System.err.println("Skipping WhatsApp send: no recipient phone number");
            return;
        }
        String to = toPhoneNumber.startsWith("whatsapp:") ? toPhoneNumber : "whatsapp:" + toPhoneNumber;
        Message.creator(
                new PhoneNumber(to),
                new PhoneNumber(fromWhatsAppNumber),
                messageBody).create();
    }
}
