// appointmentService.js
const API_URL = 'http://localhost:5000/api';

export const appointmentService = {
  async getAppointments(userId) {
    if (!userId) return [];
    try {
      const res = await fetch(`${API_URL}/appointments/${userId}`);
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.warn("Backend appointments fetch failed. Using fallback simulation.", err);
    }
    
    return this.getMockAppointments(userId);
  },

  async bookAppointment(userId, appointmentData) {
    try {
      const res = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, ...appointmentData })
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (err) {
      console.error("Failed to book appointment on backend:", err);
    }

    // Fallback: update mock storage
    const current = this.getMockAppointments(userId);
    const newAppointment = {
      id: "appt-" + Math.random().toString(36).substr(2, 9),
      userId,
      ...appointmentData,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString()
    };
    const updated = [newAppointment, ...current];
    localStorage.setItem(`socio_stream_appointments_${userId}`, JSON.stringify(updated));
    return newAppointment;
  },

  getMockAppointments(userId) {
    const cached = localStorage.getItem(`socio_stream_appointments_${userId}`);
    if (cached) {
      return JSON.parse(cached);
    }

    const defaultAppts = [
      {
        id: "appt-1",
        userId,
        title: "Cassandra DB Ingest Optimization Consultation",
        description: "One-on-one session to inspect Cassandra throughput and node replication latency parameters.",
        dateTime: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), // 2 days later
        durationMin: 45,
        type: "Tech Advisory",
        status: "CONFIRMED"
      },
      {
        id: "appt-2",
        userId,
        title: "Ingestion System Review Demo",
        description: "General architecture walkthrough of Cassandra event stream ingest patterns.",
        dateTime: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days later
        durationMin: 30,
        type: "Architecture walkthrough",
        status: "PENDING"
      }
    ];

    localStorage.setItem(`socio_stream_appointments_${userId}`, JSON.stringify(defaultAppts));
    return defaultAppts;
  }
};
