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

export interface Document {
  id: number;
  filename: string;
  file_type: string;
  file_size: number;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  document_type?: string;
  department?: string;
  language_detected?: string;
  ocr_confidence?: number;
  extracted_text?: string;
  created_at: string;
  processed_at?: string;
  uploaded_by?: string;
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

export interface DashboardData {
  user_info: {
    name: string;
    role: string;
    department?: string;
  };
  document_stats: {
    total: number;
    pending: number;
    processed: number;
    failed: number;
    recent: number;
  };
  alert_stats: {
    active: number;
    high_priority: number;
    upcoming_deadlines: number;
  };
  recent_documents: Array<{
    id: number;
    filename: string;
    type: string;
    status: string;
    created_at: string;
    uploaded_by?: string;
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
}

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  skip: number;
  limit: number;
}

export interface FileUploadResponse {
  id: number;
  filename: string;
  status: string;
  message: string;
}