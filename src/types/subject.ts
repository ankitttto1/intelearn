export interface Subject {
  id: string;
  name: string;
  description?: string;
  color?: string;
  created_at: string;
  updated_at: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  file_size: number;
  file_path?: string;
  created_at: string;
  analysis_status?: string;
}

export interface Topic {
  id: string;
  name: string;
  frequency_count: number;
  importance_score?: number;
  description?: string;
  created_at: string;
}
