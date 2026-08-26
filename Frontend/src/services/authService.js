// authService.js
const API_URL = 'http://localhost:5000/api';

export const authService = {
  getCurrentUser() {
    return localStorage.getItem('socio_stream_current_user') || null;
  },

  getDevice() {
    return localStorage.getItem('socio_stream_device') || 'Web-Chrome';
  },

  getLocation() {
    return localStorage.getItem('socio_stream_location') || 'Delhi, IN';
  },
  
  async login(username, password, device = 'Web-Chrome', location = 'Delhi, IN') {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 600));
    
    // Store credentials in localStorage
    localStorage.setItem('socio_stream_current_user', username);
    localStorage.setItem('socio_stream_device', device);
    localStorage.setItem('socio_stream_location', location);
    
    return {
      success: true,
      username,
      device,
      location,
      token: `mock-jwt-token-for-${username}`
    };
  },

  async register(username, email, password, device = 'Web-Chrome', location = 'Delhi, IN') {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      success: true,
      username,
      email,
      device,
      location
    };
  },

  logout() {
    localStorage.removeItem('socio_stream_current_user');
    localStorage.removeItem('socio_stream_device');
    localStorage.removeItem('socio_stream_location');
  }
};
