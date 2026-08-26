import axios from 'axios';

// =========================================================
// BASE API INSTANCE
// =========================================================

export const API = axios.create({
  baseURL: 'http://localhost:8081',
});

// =========================================================
// AUTH HELPER
// =========================================================

export const getLoggedUser = () => {
  const user = localStorage.getItem('healthcloud_user');

  return user ? JSON.parse(user) : null;
};

// =========================================================
// REQUEST INTERCEPTOR
// Inject JWT token
// =========================================================

API.interceptors.request.use(
  (config) => {
    const user = getLoggedUser();

    if (user && user.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// =========================================================
// AUTHENTICATION
// =========================================================

export const authService = {

  // =======================================================
  // LOGIN
  // =======================================================

  login: async (credentials) => {
    const res = await API.post(
      '/api/users/login',
      credentials
    );

    if (res.data) {
      localStorage.setItem(
        'healthcloud_user',
        JSON.stringify(res.data)
      );
    }

    return res.data;
  },

  // =======================================================
  // REGISTER
  // =======================================================

  register: async (details) => {
    const res = await API.post(
      '/api/users/register',
      details
    );

    if (res.data) {
      localStorage.setItem(
        'healthcloud_user',
        JSON.stringify(res.data)
      );
    }

    return res.data;
  },

  // =======================================================
  // CHANGE PASSWORD
  // =======================================================

  changePassword: async (
    currentPassword,
    newPassword
  ) => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.put(
      '/api/users/change-password',
      {
        username: user.username,
        currentPassword: currentPassword,
        newPassword: newPassword,
      }
    );

    return res.data;
  },

  // =======================================================
  // LOGOUT
  // =======================================================

  logout: () => {
    localStorage.removeItem(
      'healthcloud_user'
    );
  },
};

// =========================================================
// HEALTH RECORDS
// =========================================================

export const healthRecordService = {

  // -------------------------------------------------------
  // Get all health records
  // -------------------------------------------------------

  list: async () => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.get(
      `/api/health-records?username=${encodeURIComponent(
        user.username
      )}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get health record by ID
  // -------------------------------------------------------

  get: async (id) => {
    const res = await API.get(
      `/api/health-records/${id}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Create health record
  // -------------------------------------------------------

  create: async (record) => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.post(
      `/api/health-records?username=${encodeURIComponent(
        user.username
      )}`,
      record
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Update health record
  // -------------------------------------------------------

  update: async (id, record) => {
    const res = await API.put(
      `/api/health-records/${id}`,
      record
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Delete health record
  // -------------------------------------------------------

  delete: async (id) => {
    const res = await API.delete(
      `/api/health-records/${id}`
    );

    return res.data;
  },
};

// =========================================================
// MEDICAL REPORTS
// =========================================================

export const reportService = {

  // -------------------------------------------------------
  // Get all medical reports
  // -------------------------------------------------------

  list: async () => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.get(
      `/api/reports?username=${encodeURIComponent(
        user.username
      )}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get report by ID
  // -------------------------------------------------------

  get: async (id) => {
    const res = await API.get(
      `/api/reports/${id}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Create report
  // -------------------------------------------------------

  create: async (report) => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.post(
      `/api/reports?username=${encodeURIComponent(
        user.username
      )}`,
      report
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Update report
  // -------------------------------------------------------

  update: async (id, report) => {
    const res = await API.put(
      `/api/reports/${id}`,
      report
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Delete report
  // -------------------------------------------------------

  delete: async (id) => {
    const res = await API.delete(
      `/api/reports/${id}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Upload report
  // -------------------------------------------------------

  upload: async (formData) => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    formData.append(
      'username',
      user.username
    );

    const res = await API.post(
      '/api/reports/upload',
      formData,
      {
        headers: {
          'Content-Type':
            'multipart/form-data',
        },
      }
    );

    return res.data;
  },
};

// =========================================================
// APPOINTMENTS
// =========================================================

export const appointmentService = {

  // -------------------------------------------------------
  // Patient appointments
  // -------------------------------------------------------

  list: async () => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.get(
      `/api/appointments?username=${encodeURIComponent(
        user.username
      )}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Doctor dashboard appointments
  // -------------------------------------------------------

  getDoctorAppointments: async (
    username
  ) => {
    const res = await API.get(
      `/api/appointments/doctor?username=${encodeURIComponent(
        username
      )}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get appointment by ID
  // -------------------------------------------------------

  get: async (id) => {
    const res = await API.get(
      `/api/appointments/${id}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Create appointment
  // -------------------------------------------------------

  create: async (appointment) => {
    const user = getLoggedUser();

    if (!user) {
      throw new Error(
        'User session not found'
      );
    }

    const res = await API.post(
      `/api/appointments?username=${encodeURIComponent(
        user.username
      )}`,
      appointment
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Update appointment
  // -------------------------------------------------------

  update: async (
    id,
    appointment
  ) => {
    const res = await API.put(
      `/api/appointments/${id}`,
      appointment
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Doctor approves appointment
  // -------------------------------------------------------

  approve: async (id) => {
    const res = await API.put(
      `/api/appointments/${id}/approve`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Delete appointment
  // -------------------------------------------------------

  delete: async (id) => {
    const res = await API.delete(
      `/api/appointments/${id}`
    );

    return res.data;
  },
};

// =========================================================
// DOCTORS
// =========================================================

export const doctorService = {

  // -------------------------------------------------------
  // Get all registered doctors
  // -------------------------------------------------------

  list: async () => {
    const res = await API.get(
      '/api/doctors'
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get doctors by specialization
  // -------------------------------------------------------

  getBySpecialization: async (
    specialization
  ) => {
    const res = await API.get(
      `/api/doctors/specialization/${encodeURIComponent(
        specialization
      )}`
    );

    return res.data;
  },
};

// =========================================================
// SMART DOCTOR RECOMMENDATION
// =========================================================

export const doctorRecommendationService = {

  recommend: async (symptoms) => {
    const res = await API.get(
      '/api/doctors/recommend',
      {
        params: {
          symptoms: symptoms,
        },
      }
    );

    return res.data;
  },
};

// =========================================================
// AI ASSISTANT
// =========================================================

export const aiAssistantService = {

  chat: async (message) => {
    const res = await API.post(
      '/api/ai/chat',
      {
        message: message,
      }
    );

    return res.data;
  },

};

// =========================================================
// CONSULTATIONS
// =========================================================

export const consultationService = {

  // -------------------------------------------------------
  // Doctor starts consultation
  //
  // Uses APPOINTMENT ID
  // -------------------------------------------------------

  start: async (
    appointmentId
  ) => {
    const res = await API.post(
      `/api/consultations/start/${appointmentId}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get consultation by CONSULTATION ID
  // -------------------------------------------------------

  getById: async (
    consultationId
  ) => {
    const res = await API.get(
      `/api/consultations/${consultationId}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get consultation by APPOINTMENT ID
  // -------------------------------------------------------

  getByAppointment: async (
    appointmentId
  ) => {
    const res = await API.get(
      `/api/consultations/appointment/${appointmentId}`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Get all messages
  // -------------------------------------------------------

  getMessages: async (
    consultationId
  ) => {
    const res = await API.get(
      `/api/consultations/${consultationId}/messages`
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Send message
  // -------------------------------------------------------

  sendMessage: async (
    consultationId,
    message
  ) => {
    const res = await API.post(
      `/api/consultations/${consultationId}/messages`,
      message
    );

    return res.data;
  },

  // -------------------------------------------------------
  // Complete consultation
  //
  // Uses APPOINTMENT ID
  // -------------------------------------------------------

  complete: async (
    appointmentId,
    consultationData
  ) => {
    const res = await API.post(
      `/api/consultations/complete/${appointmentId}`,
      consultationData
    );

    return res.data;
  },
};