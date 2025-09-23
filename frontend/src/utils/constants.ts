// API endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REGISTER: '/auth/register',
    PROFILE: '/auth/profile',
    REFRESH: '/auth/refresh',
  },
  DOCUMENTS: {
    BASE: '/documents',
    UPLOAD: '/documents/upload',
    SUMMARIES: (id: number) => `/documents/${id}/summaries`,
    DOWNLOAD: (id: number) => `/documents/${id}/download`,
    DELETE: (id: number) => `/documents/${id}`,
  },
  SEARCH: {
    BASE: '/search',
    VOICE: '/search/voice',
  },
  ALERTS: {
    BASE: '/alerts',
    ACKNOWLEDGE: (id: number) => `/alerts/${id}/acknowledge`,
    DISMISS: (id: number) => `/alerts/${id}/dismiss`,
  },
  DASHBOARD: '/dashboard',
};

// File upload settings
export const UPLOAD_SETTINGS = {
  MAX_FILE_SIZE: 50 * 1024 * 1024, // 50MB
  ALLOWED_TYPES: [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
    'image/jpeg',
    'image/png',
    'image/gif',
  ],
  ALLOWED_EXTENSIONS: ['.pdf', '.doc', '.docx', '.txt', '.jpg', '.jpeg', '.png', '.gif'],
};

// Document types
export const DOCUMENT_TYPES = [
  { value: 'contract', label: 'Contract' },
  { value: 'report', label: 'Report' },
  { value: 'invoice', label: 'Invoice' },
  { value: 'manual', label: 'Manual' },
  { value: 'policy', label: 'Policy' },
  { value: 'regulation', label: 'Regulation' },
  { value: 'memo', label: 'Memo' },
  { value: 'presentation', label: 'Presentation' },
  { value: 'other', label: 'Other' },
];

// Departments
export const DEPARTMENTS = [
  { value: 'hr', label: 'Human Resources' },
  { value: 'finance', label: 'Finance' },
  { value: 'legal', label: 'Legal' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'sales', label: 'Sales' },
  { value: 'operations', label: 'Operations' },
  { value: 'it', label: 'Information Technology' },
];

// User roles
export const USER_ROLES = [
  { value: 'admin', label: 'Administrator' },
  { value: 'manager', label: 'Manager' },
  { value: 'compliance_officer', label: 'Compliance Officer' },
  { value: 'engineer', label: 'Engineer' },
  { value: 'user', label: 'User' },
];

// Alert types
export const ALERT_TYPES = [
  { value: 'compliance', label: 'Compliance' },
  { value: 'deadline', label: 'Deadline' },
  { value: 'regulatory', label: 'Regulatory' },
  { value: 'anomaly', label: 'Anomaly' },
  { value: 'mention', label: 'Mention' },
  { value: 'general', label: 'General' },
];

// Priority levels
export const PRIORITY_LEVELS = [
  { value: 'high', label: 'High', color: 'red' },
  { value: 'medium', label: 'Medium', color: 'yellow' },
  { value: 'low', label: 'Low', color: 'green' },
];

// Processing statuses
export const PROCESSING_STATUSES = [
  { value: 'pending', label: 'Pending', color: 'yellow' },
  { value: 'processing', label: 'Processing', color: 'blue' },
  { value: 'completed', label: 'Completed', color: 'green' },
  { value: 'failed', label: 'Failed', color: 'red' },
];

// Languages
export const SUPPORTED_LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'es', label: 'Spanish' },
  { value: 'fr', label: 'French' },
  { value: 'de', label: 'German' },
  { value: 'it', label: 'Italian' },
  { value: 'pt', label: 'Portuguese' },
  { value: 'zh', label: 'Chinese' },
  { value: 'ja', label: 'Japanese' },
  { value: 'ko', label: 'Korean' },
  { value: 'ar', label: 'Arabic' },
];

// Pagination
export const PAGINATION = {
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100,
  PAGE_SIZE_OPTIONS: [5, 10, 20, 50],
};

// Local storage keys
export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'access_token',
  REFRESH_TOKEN: 'refresh_token',
  USER: 'user',
  THEME: 'theme',
  LANGUAGE: 'language',
  RECENT_SEARCHES: 'recent_searches',
};

// Toast message durations
export const TOAST_DURATION = {
  SUCCESS: 3000,
  ERROR: 5000,
  INFO: 4000,
  WARNING: 4000,
};

// API configuration
export const API_CONFIG = {
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000,
};

// Date formats
export const DATE_FORMATS = {
  SHORT: 'MMM dd, yyyy',
  LONG: 'MMMM dd, yyyy',
  WITH_TIME: 'MMM dd, yyyy HH:mm',
  TIME_ONLY: 'HH:mm',
  ISO: "yyyy-MM-dd'T'HH:mm:ss.SSSxxx",
};

// Theme colors
export const THEME_COLORS = {
  PRIMARY: '#2563eb',
  SUCCESS: '#16a34a',
  WARNING: '#d97706',
  DANGER: '#dc2626',
  INFO: '#0891b2',
  GRAY: '#6b7280',
};

// Feature flags
export const FEATURES = {
  VOICE_SEARCH: true,
  REAL_TIME_ALERTS: true,
  BULK_UPLOAD: true,
  EXPORT_FUNCTIONALITY: true,
  ADVANCED_SEARCH: true,
  MULTI_LANGUAGE: true,
};

// Default values
export const DEFAULTS = {
  SEARCH_LIMIT: 10,
  SUMMARY_LENGTH: 500,
  CONFIDENCE_THRESHOLD: 0.7,
  AUTO_REFRESH_INTERVAL: 30000, // 30 seconds
};