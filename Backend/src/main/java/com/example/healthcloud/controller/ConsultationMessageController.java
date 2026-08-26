package com.example.healthcloud.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.entity.ConsultationMessage;
import com.example.healthcloud.service.ConsultationMessageService;

@RestController
@RequestMapping("/api/consultations")
@CrossOrigin(origins = "http://localhost:5173")
public class ConsultationMessageController {

    private final ConsultationMessageService messageService;

    public ConsultationMessageController(ConsultationMessageService messageService) {
        this.messageService = messageService;
    }

    // Get all messages for a consultation
    @GetMapping("/{consultationId}/messages")
    public ResponseEntity<List<ConsultationMessage>> getMessages(
            @PathVariable Long consultationId) {

        return ResponseEntity.ok(messageService.getMessages(consultationId));
    }

    // Send a message
    @PostMapping("/{consultationId}/messages")
    public ResponseEntity<ConsultationMessage> sendMessage(
            @PathVariable Long consultationId,
            @RequestBody ConsultationMessage message) {

        ConsultationMessage saved = messageService.sendMessage(consultationId, message);

        return new ResponseEntity<>(saved, HttpStatus.CREATED);
    }
}