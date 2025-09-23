// Environment configuration
export const config = {
  // API configuration
  API_URL: process.env.REACT_APP_API_URL || 'http://localhost:8000',
  
  // Feature flags
  FEATURES: {
    VOICE_SEARCH: process.env.REACT_APP_ENABLE_VOICE_SEARCH === 'true',
    REAL_TIME_ALERTS: process.env.REACT_APP_ENABLE_REAL_TIME_ALERTS === 'true',
    ADVANCED_SEARCH: process.env.REACT_APP_ENABLE_ADVANCED_SEARCH === 'true',
    EXPORT_FUNCTIONALITY: process.env.REACT_APP_ENABLE_EXPORT === 'true',
  },
  
  // Application settings
  APP_NAME: process.env.REACT_APP_NAME || 'InsightX',
  APP_VERSION: process.env.REACT_APP_VERSION || '1.0.0',
  
  // Development settings
  IS_DEVELOPMENT: process.env.NODE_ENV === 'development',
  IS_PRODUCTION: process.env.NODE_ENV === 'production',
  
  // External services
  SENTRY_DSN: process.env.REACT_APP_SENTRY_DSN,
  GOOGLE_ANALYTICS_ID: process.env.REACT_APP_GA_ID,
  
  // File upload settings
  MAX_FILE_SIZE: parseInt(process.env.REACT_APP_MAX_FILE_SIZE || '52428800'), // 50MB default
  
  // Pagination
  DEFAULT_PAGE_SIZE: parseInt(process.env.REACT_APP_DEFAULT_PAGE_SIZE || '10'),
  
  // Timeouts
  API_TIMEOUT: parseInt(process.env.REACT_APP_API_TIMEOUT || '30000'), // 30 seconds
  
  // Theme
  DEFAULT_THEME: process.env.REACT_APP_DEFAULT_THEME || 'light',
};