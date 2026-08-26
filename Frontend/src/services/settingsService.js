import { API } from '../api';

export const settingsService = {
  async getSettings(userId) {
    if (!userId) return null;
    try {
      const res = await API.get(`/api/settings/${userId}`);
      return res.data;
    } catch (err) {
      console.warn("Backend settings fetch failed. Using fallback simulation.", err);
    }
    
    // Fallback: LocalStorage
    return this.getMockSettings(userId);
  },

  async updateSettings(userId, settings) {
    try {
      const res = await API.put(`/api/settings/${userId}`, settings);
      return res.data;
    } catch (err) {
      console.error("Failed to save settings to backend:", err);
    }
    
    // Save to local storage mock
    localStorage.setItem(`socio_stream_settings_${userId}`, JSON.stringify(settings));
    return settings;
  },

  getMockSettings(userId) {
    const cached = localStorage.getItem(`socio_stream_settings_${userId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    const defaultSettings = {
      userId,
      emailNotifications: true,
      smsNotifications: false,
      whatsappNotifications: true,
      inAppNotifications: true,
      darkMode: true,
      privacyProfileVisible: true,
      sessionTimeoutMin: 30,
      twoFactorAuth: false
    };

    localStorage.setItem(`socio_stream_settings_${userId}`, JSON.stringify(defaultSettings));
    return defaultSettings;
  }
};
