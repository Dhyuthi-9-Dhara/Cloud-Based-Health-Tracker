package com.example.healthcloud.service;

import com.example.healthcloud.dto.NotificationRequest;
import com.example.healthcloud.dto.NotificationResponse;
import com.example.healthcloud.entity.Notification;
import com.example.healthcloud.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Autowired
    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotificationsForUser(String userId) {
        return notificationRepository.findByUserIdOrderByTimestampDesc(userId)
                .stream()
                .map(NotificationResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotificationsByChannel(String userId, String channel) {
        return notificationRepository.findByUserIdAndChannelOrderByTimestampDesc(userId, channel)
                .stream()
                .map(NotificationResponse::new)
                .collect(Collectors.toList());
    }

    @Transactional
    public NotificationResponse createNotification(NotificationRequest request) {
        Notification notification = new Notification(
                request.getUserId(),
                request.getTitle(),
                request.getMessage(),
                request.getChannel(),
                request.getType()
        );
        Notification saved = notificationRepository.save(notification);
        return new NotificationResponse(saved);
    }

    @Transactional
    public NotificationResponse markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Notification with ID " + id + " not found"));
        notification.setRead(true);
        Notification saved = notificationRepository.save(notification);
        return new NotificationResponse(saved);
    }

    @Transactional
    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new IllegalArgumentException("Notification with ID " + id + " not found");
        }
        notificationRepository.deleteById(id);
    }
}
