export interface Lead {
  id: string;
  name: string;
  role: string;
  businessName: string;
  businessDuration: string;
  companyDomain: string; // Added for fetching real company logos
  location: string;
  profileUrl: string;
  source: string;
  avatarUrl: string;
  status: 'new' | 'synced';
}

export interface LogEntry {
  id: string;
  timestamp: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface AppConfig {
  geminiApiKey: string;
  notionToken: string;
  notionDbId: string;
}

export enum AppState {
  IDLE = 'IDLE',
  RUNNING = 'RUNNING',
  FINISHED = 'FINISHED',
}