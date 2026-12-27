import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 10000
});

// Request interceptor to attach JWT auth token
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('hh_auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

// Export individual API modules
export const api = {
  // Health
  checkHealth: () => apiClient.get('/health'),

  // 1. Authentication
  auth: {
    login: (email, password) => apiClient.post('/auth/login', { email, password }),
    register: (data) => apiClient.post('/auth/register', data),
    getMe: () => apiClient.get('/auth/me'),
    logout: () => {
      localStorage.removeItem('hh_auth_token');
      localStorage.removeItem('hh_user_data');
      return apiClient.post('/auth/logout');
    }
  },

  // 2. Wedding Profile
  wedding: {
    getProfile: () => apiClient.get('/wedding/profile'),
    updateProfile: (data) => apiClient.post('/wedding/profile', data)
  },

  // 3. Rituals
  rituals: {
    getAll: (params) => apiClient.get('/rituals', { params }),
    selectRitual: (ritualName) => apiClient.post('/rituals/select', { ritualName }),
    removeRitual: (ritualName) => apiClient.delete(`/rituals/select/${encodeURIComponent(ritualName)}`),
    generateFusionPlan: (data) => apiClient.post('/rituals/fusion-plan', data)
  },

  // 4. Vendors
  vendors: {
    getAll: (params) => apiClient.get('/vendors', { params }),
    getRecommendations: (params) => apiClient.get('/vendors/recommendations', { params }),
    getById: (id) => apiClient.get(`/vendors/${id}`)
  },

  // 5. Budget
  budget: {
    get: () => apiClient.get('/budget'),
    getSummary: () => apiClient.get('/budget/summary'),
    addExpense: (data) => apiClient.post('/budget/expense', data),
    updateExpense: (id, data) => apiClient.put(`/budget/expense/${id}`, data),
    deleteExpense: (id) => apiClient.delete(`/budget/expense/${id}`),
    getAiRecommendations: () => apiClient.get('/budget/ai-recommendations')
  },

  // 6. Guests
  guests: {
    getAll: (params) => apiClient.get('/guests', { params }),
    getStats: () => apiClient.get('/guests/stats'),
    add: (data) => apiClient.post('/guests', data),
    update: (id, data) => apiClient.put(`/guests/${id}`, data),
    delete: (id) => apiClient.delete(`/guests/${id}`),
    lookupRsvp: (name) => apiClient.post('/guests/rsvp', { name }),
    confirmRsvp: (data) => apiClient.post('/guests/rsvp', data)
  },

  // 7. Timeline
  timeline: {
    get: () => apiClient.get('/timeline'),
    create: (data) => apiClient.post('/timeline', data),
    update: (id, data) => apiClient.put(`/timeline/${id}`, data),
    delete: (id) => apiClient.delete(`/timeline/${id}`),
    generate: (data) => apiClient.post('/timeline/generate', data)
  },

  // 8. Destinations
  destinations: {
    getAll: (params) => apiClient.get('/destinations', { params }),
    getById: (id) => apiClient.get(`/destinations/${id}`)
  },

  // 9. Enquiries & Consultations
  enquiries: {
    submit: (data) => apiClient.post('/enquiries', data),
    bookConsultation: (data) => apiClient.post('/enquiries/consultations', data)
  },

  // 10. Admin
  admin: {
    getStats: () => apiClient.get('/admin/stats'),
    getUsers: () => apiClient.get('/admin/users'),
    updateUserRole: (id, role) => apiClient.put(`/admin/users/${id}/role`, { role }),
    deleteUser: (id) => apiClient.delete(`/admin/users/${id}`),
    getEnquiries: () => apiClient.get('/enquiries'),
    getConsultations: () => apiClient.get('/enquiries/consultations')
  },

  // 11. 6 Cognitive Heritage Systems
  ai: {
    culturalFusion: (data) => apiClient.post('/ai/cultural-fusion-engine', data),
    ritualIntelligence: (data) => apiClient.post('/ai/ritual-intelligence', data),
    familyHarmony: (data) => apiClient.post('/ai/family-harmony', data),
    vendorIntelligence: (data) => apiClient.post('/ai/smart-vendor-intelligence', data),
    budgetOptimizer: (data) => apiClient.post('/ai/budget-timeline-optimizer', data),
    digitalWeddingTwin: (data) => apiClient.post('/ai/digital-wedding-twin', data)
  },

  // 12. AI Concierge
  concierge: {
    sendMessage: (message, context) => apiClient.post('/concierge/chat', { message, context })
  }
};

export default api;
