export interface User {
  id: number;
  email: string;
  full_name: string;
  role: 'admin' | 'manager' | 'compliance_officer' | 'engineer';
  department?: string;
  is_active: boolean;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  full_name: string;
  role: string;
  department?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: User;
}

// Updated Document interface to match backend
export interface Document {
  _id: string;
  id: string;
  filename: string;
  originalName: string;
  fileType: string;
  fileSize: number;
  processingStatus: 'pending' | 'processing' | 'completed' | 'failed';
  documentCategory?: string;
  extractedText?: string;
  summary?: string;
  processingTime: number;
  qualityScore: number;
  uploadedBy?: string;
  errorMessage?: string;
  entities?: Array<{
    text: string;
    label: string;
    confidence: number;
  }>;
  sentiment?: {
    label: string;
    score: number;
  };
  keyMetrics?: {
    numbersFound: number;
    percentagesFound: number;
    currencyAmounts: number;
    sampleNumbers: string[];
    samplePercentages: string[];
    sampleCurrencies: string[];
  };
  metadata?: {
    aiModelUsed?: string;
    summary_quality?: {
      quality_score: number;
      business_content_coverage: number;
      length_appropriateness: number;
      information_density: number;
      critical_elements_included: number;
      readability_score: number;
      details: {
        business_elements_found: number;
        business_elements_summarized: number;
        summary_compression_ratio: number;
        key_terms_preserved: number;
        sentence_structure_quality: number;
      };
    };
    content_analysis?: {
      entities: Array<{
        text: string;
        label: string;
        confidence: number;
      }>;
      sentiment: {
        label: string;
        score: number;
      };
      document_category: string;
      key_metrics: any;
    };
    file_size: number;
    text_length: number;
    summary_length: number;
    processing_time_seconds: number;
    processing_successful: boolean;
  };
  createdAt: string;
  updatedAt: string;
  fileUrl?: string;
  processingDuration?: string;
}

export interface DocumentSummary {
  id: number;
  document_id: number;
  role: string;
  summary_text: string;
  key_points?: string[];
  action_items?: ActionItem[];
  deadlines?: Deadline[];
  confidence_score?: number;
  created_at: string;
}

export interface ActionItem {
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  assigned_to?: string;
}

export interface Deadline {
  title: string;
  date: string;
  description?: string;
  priority: 'high' | 'medium' | 'low';
}

export interface Alert {
  id: number;
  title: string;
  description: string;
  alert_type: 'compliance' | 'deadline' | 'regulatory' | 'general';
  priority: 'high' | 'medium' | 'low';
  status: 'active' | 'acknowledged' | 'dismissed';
  document_id?: number;
  source_text?: string;
  target_roles?: string[];
  target_departments?: string[];
  deadline_date?: string;
  days_until_deadline?: number;
  created_at: string;
  acknowledged_at?: string;
  acknowledged_by?: string;
}

export interface SearchRequest {
  query: string;
  limit?: number;
  filters?: Record<string, any>;
}

export interface SearchResult {
  document_id: number;
  filename: string;
  document_type?: string;
  relevance_score: number;
  snippet: string;
  summary?: string;
  created_at: string;
  department?: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResult[];
  total_results: number;
  voice_transcript?: string;
  processing_time?: number;
}

// Updated Dashboard interfaces to match backend stats
export interface ProcessingStats {
  total_documents: number;
  pending_documents: number;
  processing_documents: number;
  completed_documents: number;
  failed_documents: number;
  average_processing_time: number;
  success_rate: number;
  documents_today: number;
  documents_this_week: number;
  documents_this_month: number;
}

export interface DocumentTypeStats {
  type_distribution: Array<{
    fileType: string;
    count: number;
    percentage: number;
  }>;
  category_distribution: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
}

export interface PerformanceStats {
  average_processing_time: number;
  average_quality_score: number;
  processing_success_rate: number;
  documents_processed_last_24h: number;
  peak_processing_hours: Array<{
    hour: number;
    count: number;
  }>;
  quality_score_distribution: Array<{
    range: string;
    count: number;
  }>;
}

export interface DashboardData {
  user_info: {
    name: string;
    role: string;
    department?: string;
  };
  document_stats: {
    total: number;
    pending: number;
    processing: number;
    completed: number;
    failed: number;
    recent: number;
  };
  alert_stats: {
    active: number;
    high_priority: number;
    upcoming_deadlines: number;
  };
  recent_documents: Array<{
    id: string;
    filename: string;
    fileType: string;
    processingStatus: string;
    createdAt: string;
    uploadedBy?: string;
    qualityScore?: number;
  }>;
  recent_alerts: Array<{
    id: number;
    title: string;
    priority: string;
    type: string;
    deadline_date?: string;
    days_until_deadline?: number;
    created_at: string;
  }>;
  processing_stats: {
    file_types: Array<{ type: string; count: number }>;
    daily_uploads: Array<{ date: string; count: number }>;
  };
  role_specific: {
    summaries_available: number;
    role: string;
  };
  health_status: {
    api: any;
    status: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: {
    documents: T[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  };
}

export interface FileUploadResponse {
  success: boolean;
  message: string;
  data: {
    id: string;
    filename: string;
    status: string;
    fileSize: number;
    fileType: string;
    uploadedAt: string;
  };
}

export interface HealthStatus {
  status: string;
  timestamp: string;
  services: {
    database: string;
    ai_service: string;
    file_storage: string;
  };
  version: string;
}