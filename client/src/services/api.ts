import axios, { AxiosResponse, AxiosError } from 'axios';
import { toast } from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('access_token');
      localStorage.removeItem('user');
      window.location.href = '/login';
      toast.error('Session expired. Please login again.');
    } else if (error.response?.status === 403) {
      toast.error('Access denied. You do not have permission to perform this action.');
    } else if (error.response?.status && error.response.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.response?.data && typeof error.response.data === 'object' && 'message' in error.response.data) {
      toast.error((error.response.data as { message: string }).message);
    } else {
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

export default api;

// Document service
export const documentService = {
  // Upload document
  uploadDocument: async (file: File, description?: string, category?: string) => {
    const formData = new FormData();
    formData.append('file', file);
    if (description) formData.append('description', description);
    if (category) formData.append('category', category);

    const response = await api.post('/api/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  // Get all documents with pagination and filtering
  getAllDocuments: async (params?: {
    page?: number;
    limit?: number;
    status?: string;
    fileType?: string;
    category?: string;
    search?: string;
  }) => {
    const response = await api.get('/api/documents', { params });
    return response.data;
  },

  // Get document by ID
  getDocumentById: async (id: string) => {
    const response = await api.get(`/api/documents/${id}`);
    return response.data;
  },

  // Get document summary
  getDocumentSummary: async (id: string) => {
    const response = await api.get(`/api/documents/${id}/summary`);
    return response.data;
  },

  // Get document analysis
  getDocumentAnalysis: async (id: string) => {
    const response = await api.get(`/api/documents/${id}/analysis`);
    return response.data;
  },

  // Delete document
  deleteDocument: async (id: string) => {
    const response = await api.delete(`/api/documents/${id}`);
    return response.data;
  },

  // Process document manually
  processDocument: async (id: string) => {
    const response = await api.post(`/api/documents/process/${id}`);
    return response.data;
  },

  // Search documents by content
  searchDocuments: async (query: string, page?: number, limit?: number) => {
    const response = await api.get('/api/documents/search/content', {
      params: { q: query, page, limit }
    });
    return response.data;
  },

  // Batch process documents
  batchProcessDocuments: async (documentIds: string[]) => {
    const response = await api.post('/api/documents/batch/process', {
      documentIds
    });
    return response.data;
  },
};

// Statistics service
export const statsService = {
  // Get processing statistics
  getProcessingStats: async () => {
    const response = await api.get('/api/documents/stats/processing');
    return response.data;
  },

  // Get document type statistics
  getDocumentTypeStats: async () => {
    const response = await api.get('/api/documents/stats/types');
    return response.data;
  },

  // Get performance statistics
  getPerformanceStats: async (timeRange?: number) => {
    const response = await api.get('/api/documents/stats/performance', {
      params: { timeRange }
    });
    return response.data;
  },
};

// Health service
export const healthService = {
  // Check API health
  checkApiHealth: async () => {
    const response = await api.get('/api/health');
    return response.data;
  },

  // Check all services health
  checkAllServicesHealth: async () => {
    try {
      const apiHealth = await healthService.checkApiHealth();
      return {
        api: apiHealth,
        status: 'healthy'
      };
    } catch (error) {
      return {
        api: null,
        status: 'unhealthy'
      };
    }
  },
};

// Dashboard service
export const dashboardService = {
  // Get dashboard data
  getDashboardData: async () => {
    try {
      const [
        processingStats,
        typeStats,
        performanceStats,
        recentDocuments,
        healthStatus
      ] = await Promise.all([
        statsService.getProcessingStats(),
        statsService.getDocumentTypeStats(),
        statsService.getPerformanceStats(24), // Last 24 hours
        documentService.getAllDocuments({ limit: 5, page: 1 }), // Recent documents
        healthService.checkAllServicesHealth()
      ]);

      return {
        processingStats: processingStats.data || {},
        typeStats: typeStats.data || {},
        performanceStats: performanceStats.data || {},
        recentDocuments: recentDocuments.data || {},
        healthStatus: healthStatus || {},
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      throw error;
    }
  },
};

// Alert service
export const alertService = {
  // Get all alerts
  getAlerts: async () => {
    const response = await api.get('/api/alerts');
    return response.data;
  },

  // Get alert statistics
  getAlertStats: async () => {
    const response = await api.get('/api/alerts/stats');
    return response.data;
  },

  // Resolve an alert
  resolveAlert: async (alertId: string) => {
    const response = await api.post(`/api/alerts/${alertId}/resolve`);
    return response.data;
  },

  // Dismiss an alert
  dismissAlert: async (alertId: string) => {
    const response = await api.post(`/api/alerts/${alertId}/dismiss`);
    return response.data;
  },
};

// Auth service (updated for our backend)
export const authService = {
  login: async (credentials: { email: string; password: string }) => {
    // For now, we'll use a simple mock auth since the backend doesn't have auth yet
    // This can be updated when authentication is implemented
    localStorage.setItem('access_token', 'mock-token');
    localStorage.setItem('user', JSON.stringify({
      id: 1,
      email: credentials.email,
      full_name: 'Demo User',
      role: 'admin',
      department: 'IT'
    }));
    
    return {
      access_token: 'mock-token',
      user: {
        id: 1,
        email: credentials.email,
        full_name: 'Demo User',
        role: 'admin',
        department: 'IT'
      }
    };
  },

  logout: async () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
  },

  getProfile: async () => {
    const user = localStorage.getItem('user');
    if (user) {
      return JSON.parse(user);
    }
    throw new Error('No user logged in');
  },

  updateProfile: async (data: any) => {
    const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
    const updatedUser = { ...currentUser, ...data };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    return updatedUser;
  },

  register: async (userData: any) => {
    // Mock registration
    const user = {
      id: Date.now(),
      ...userData,
      created_at: new Date().toISOString()
    };
    return user;
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('access_token');
  },

  // Get current user
  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },
};