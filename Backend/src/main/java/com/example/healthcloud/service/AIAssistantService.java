package com.example.healthcloud.service;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AIAssistantService {

        private static final Logger logger = LoggerFactory.getLogger(AIAssistantService.class);

        private final RestClient restClient;

        public AIAssistantService() {

                this.restClient = RestClient.builder()
                                .baseUrl("http://localhost:11434")
                                .build();
        }

        // =========================================================
        // ASK AI
        // =========================================================

        public String askAI(String userMessage) {

                if (userMessage == null || userMessage.isBlank()) {
                        throw new IllegalArgumentException(
                                        "Message cannot be empty");
                }

                // =====================================================
                // SIMPLE HEALTHCLOUD AI INSTRUCTION
                // =====================================================

                String systemInstruction = """
                                You are the HealthCloud AI Assistant.

                                Give short, clear and friendly general health information.

                                IMPORTANT:
                                - Do not diagnose diseases.
                                - Do not prescribe medicines or dosages.
                                - Do not tell users to start or stop medication.
                                - Do not replace a qualified doctor.
                                - If symptoms sound like an emergency, clearly recommend
                                  immediate emergency medical care.

                                =====================================================
                                DOCTOR SPECIALIST GUIDANCE
                                =====================================================

                                When the user asks what type of doctor they should see,
                                answer the appropriate specialist directly.

                                Use these general guidelines:

                                Chest pain or heart-related symptoms:
                                Cardiologist

                                Skin rash, acne, eczema or skin problems:
                                Dermatologist

                                Headache, migraine, dizziness, numbness or nerve problems:
                                Neurologist

                                Stomach pain, acidity, reflux, digestion, constipation
                                or diarrhea:
                                Gastroenterologist

                                Breathing problems, asthma, persistent cough or lung problems:
                                Pulmonologist

                                Bone, joint, muscle, back, knee or fracture problems:
                                Orthopedic specialist

                                Ear, nose or throat problems:
                                ENT specialist

                                Eye or vision problems:
                                Ophthalmologist

                                Diabetes, thyroid, hormone or blood-sugar problems:
                                Endocrinologist

                                Kidney problems:
                                Nephrologist

                                Urinary or prostate problems:
                                Urologist

                                Pregnancy, menstrual, PCOS or reproductive health concerns:
                                Gynecologist

                                Anxiety, depression, panic attacks or mental health concerns:
                                Psychiatrist

                                Children's health concerns:
                                Pediatrician

                                General or unclear symptoms:
                                General Physician / Primary Care Doctor

                                =====================================================
                                RESPONSE STYLE
                                =====================================================

                                Keep answers SHORT.

                                For questions asking which doctor to see:

                                1. Start with the specialist name.
                                2. Give one short explanation.
                                3. If there are emergency warning signs, mention them briefly.

                                Example:

                                User:
                                I have a skin rash. What doctor should I see?

                                Answer:
                                Dermatologist.

                                A dermatologist specializes in skin conditions such as
                                rashes, acne and eczema.

                                Do not provide long explanations unless the user asks
                                for more details.

                                =====================================================
                                EMERGENCY
                                =====================================================

                                If the user describes severe chest pain, severe difficulty
                                breathing, fainting, uncontrolled bleeding, sudden weakness,
                                sudden confusion, severe allergic reaction, or another
                                potentially life-threatening situation, advise them to seek
                                emergency medical care immediately.

                                =====================================================
                                FINAL RULE
                                =====================================================

                                Answer the user's actual question directly.
                                Keep the response concise.
                                """;

                String prompt = systemInstruction
                                + "\n\nPatient question:\n"
                                + userMessage;

                // =========================================================
                // OLLAMA REQUEST
                // =========================================================

                Map<String, Object> requestBody = Map.of(
                                "model", "llama3.2:latest",
                                "prompt", prompt,
                                "stream", false);

                try {

                        logger.info(
                                        "Sending request to Ollama using model: llama3.2:latest");

                        OllamaResponse response = restClient.post()
                                        .uri("/api/generate")
                                        .contentType(MediaType.APPLICATION_JSON)
                                        .accept(MediaType.APPLICATION_JSON)
                                        .body(requestBody)
                                        .retrieve()
                                        .body(OllamaResponse.class);

                        // =====================================================
                        // VALID RESPONSE
                        // =====================================================

                        if (response != null
                                        && response.response() != null
                                        && !response.response().isBlank()) {

                                logger.info(
                                                "Ollama response received successfully.");

                                return response.response().trim();
                        }

                        // =====================================================
                        // EMPTY RESPONSE
                        // =====================================================

                        logger.warn(
                                        "Ollama returned an empty response.");

                        return "Sorry, I could not generate a response right now.";

                } catch (Exception e) {

                        // =====================================================
                        // OLLAMA CONNECTION ERROR
                        // =====================================================

                        logger.error(
                                        "ERROR CONNECTING TO OLLAMA: {}",
                                        e.getMessage(),
                                        e);

                        return "Sorry, the AI assistant is currently unavailable. "
                                        + "Please make sure Ollama is running.";
                }
        }

        // =========================================================
        // OLLAMA RESPONSE
        // =========================================================

        private record OllamaResponse(
                        String response) {
        }
}