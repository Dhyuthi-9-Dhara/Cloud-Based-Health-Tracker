package com.example.healthcloud.controller;

import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.example.healthcloud.dto.AIChatRequest;
import com.example.healthcloud.service.AIAssistantService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "http://localhost:5173")
public class AIAssistantController {

    private final AIAssistantService aiAssistantService;

    public AIAssistantController(
            AIAssistantService aiAssistantService) {

        this.aiAssistantService = aiAssistantService;
    }

    // =========================================================
    // AI CHAT
    // =========================================================

    @PostMapping("/chat")
    public ResponseEntity<Map<String, String>> chat(
            @Valid @RequestBody AIChatRequest request) {

        String reply = aiAssistantService.askAI(
                request.message());

        return ResponseEntity.ok(
                Map.of("reply", reply));
    }
}