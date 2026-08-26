package com.example.healthcloud.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.healthcloud.entity.Consultation;
import com.example.healthcloud.entity.ConsultationMessage;
import com.example.healthcloud.exception.ResourceNotFoundException;
import com.example.healthcloud.repository.ConsultationMessageRepository;
import com.example.healthcloud.repository.ConsultationRepository;

@Service
@Transactional
public class ConsultationMessageService {

    private final ConsultationMessageRepository messageRepository;
    private final ConsultationRepository consultationRepository;

    public ConsultationMessageService(
            ConsultationMessageRepository messageRepository,
            ConsultationRepository consultationRepository) {
        this.messageRepository = messageRepository;
        this.consultationRepository = consultationRepository;
    }

    public List<ConsultationMessage> getMessages(Long consultationId) {
        return messageRepository.findByConsultationIdOrderBySentAtAsc(consultationId);
    }

    public ConsultationMessage sendMessage(
            Long consultationId,
            ConsultationMessage message) {

        Consultation consultation = consultationRepository.findById(consultationId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Consultation not found with id: " + consultationId));

        message.setConsultation(consultation);

        return messageRepository.save(message);
    }
}