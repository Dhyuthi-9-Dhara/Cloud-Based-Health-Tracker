import { API } from '../api';

export const notificationService = {
  async getNotifications(userId) {
    if (!userId) return [];
    try {
      const res = await API.get(`/api/notifications/${userId}`);
      return res.data;
    } catch (err) {
      console.warn("Backend notification fetch failed. Using fallback simulation.", err);
    }
    
    // In-memory fallback if backend is offline/mock
    return this.getMockNotifications(userId);
  },

  async markAsRead(id) {
    try {
      const res = await API.put(`/api/notifications/${id}/read`);
      return res.data;
    } catch (err) {
      console.error("Failed to mark notification as read on backend:", err);
    }
    return { success: true, id, read: true };
  },

  async deleteNotification(id) {
    try {
      const res = await API.delete(`/api/notifications/${id}`);
      return res.data;
    } catch (err) {
      console.error("Failed to delete notification on backend:", err);
    }
    return { success: true, id };
  },

  async createNotification(userId, title, message, channel, type = 'info') {
    try {
      const res = await API.post(`/api/notifications`, { userId, title, message, channel, type });
      return res.data;
    } catch (err) {
      console.error("Failed to create notification on backend:", err);
    }
    return {
      id: Math.random().toString(36).substr(2, 9),
      userId,
      title,
      message,
      channel,
      type,
      read: false,
      timestamp: new Date().toISOString()
    };
  },

  getMockNotifications(userId) {
    // Generate some consistent dummy notifications for demo purposes
    const cached = localStorage.getItem(`socio_stream_notifications_${userId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    const dummy = [
      {
        id: "notif-1",
        userId,
        title: "Security Alert",
        message: "New login from Chrome on Windows - Delhi, IN",
        channel: "EMAIL",
        type: "warning",
        read: false,
        timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString() // 5m ago
      },
      {
        id: "notif-2",
        userId,
        title: "Daily Digest",
        message: "Your weekly engagement report is ready for viewing.",
        channel: "IN_APP",
        type: "info",
        read: false,
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() // 2h ago
      },
      {
        id: "notif-3",
        userId,
        title: "OTP Verification",
        message: "Your Socio-Stream verification code is 582910.",
        channel: "SMS",
        type: "success",
        read: true,
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() // 1d ago
      },
      {
        id: "notif-4",
        userId,
        title: "Account Setup",
        message: "Welcome to Socio-Stream! Customize your profile layout.",
        channel: "WHATSAPP",
        type: "info",
        read: true,
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString() // 3d ago
      }
    ];

    localStorage.setItem(`socio_stream_notifications_${userId}`, JSON.stringify(dummy));
    return dummy;
  }
};
