// healthService.js
const API_URL = 'http://localhost:5000';

export const healthService = {
  async getSystemHealth() {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Health check connection error:", err);
    }
    return { status: "offline", timestamp: new Date().toISOString(), error: "Backend server unreachable" };
  },

  async getDatabaseStatus() {
    try {
      const res = await fetch(`${API_URL}/api/analytics/summary`);
      if (res.ok) {
        const data = await res.json();
        return data.dbStatus || { isMock: true, connectionError: "No connection info returned" };
      }
    } catch (err) {
      console.warn("Failed to fetch database status:", err);
    }
    return { isMock: true, connectionError: "Cannot establish contact with backend" };
  }
};
