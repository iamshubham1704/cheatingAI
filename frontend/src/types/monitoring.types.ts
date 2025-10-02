import { Interview, InterviewSession } from './interview.types';
import { User } from './user.types';

export interface MonitoringState {
  activeSessions: InterviewSession[];
  alerts: MonitoringAlert[];
  systemHealth: SystemHealth;
  analytics: AnalyticsData;
  isMonitoring: boolean;
  selectedSession: InterviewSession | null;
}

export interface MonitoringAlert {
  id: string;
  sessionId: string;
  type: 'cheating' | 'technical' | 'behavior' | 'system';
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  details: string;
  timestamp: Date;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: Date;
}

export interface CheatingDetection {
  sessionId: string;
  candidateId: string;
  type: 'multiple-faces' | 'no-face' | 'looking-away' | 'tab-switch' | 'copy-paste' | 'external-help';
  confidence: number; // 0-1
  timestamp: Date;
  evidence?: {
    screenshot?: string;
    audioClip?: string;
    metadata?: Record<string, any>;
  };
}

export interface SystemHealth {
  serverStatus: 'healthy' | 'degraded' | 'down';
  databaseStatus: 'healthy' | 'degraded' | 'down';
  webrtcStatus: 'healthy' | 'degraded' | 'down';
  websocketStatus: 'healthy' | 'degraded' | 'down';
  activeSessions: number;
  serverLoad: number; // 0-100
  memoryUsage: number; // 0-100
  responseTime: number; // in ms
  lastCheck: Date;
}

export interface AnalyticsData {
  totalInterviews: number;
  completedInterviews: number;
  averageRating: number;
  averageDuration: number;
  successRate: number;
  popularPositions: string[];
  recruitersActive: number;
  candidatesActive: number;
  peakHours: number[];
  weeklyTrend: number[];
  monthlyTrend: number[];
}

export interface LiveMetrics {
  sessionId: string;
  timestamp: Date;
  metrics: {
    videoQuality: number; // 0-100
    audioQuality: number; // 0-100
    networkLatency: number; // in ms
    packetLoss: number; // percentage
    cpuUsage: number; // 0-100
    memoryUsage: number; // 0-100
    bandwidthUsage: number; // in kbps
  };
}

export interface SessionRecording {
  id: string;
  sessionId: string;
  interviewId: string;
  type: 'video' | 'audio' | 'screen';
  url: string;
  duration: number; // in seconds
  size: number; // in bytes
  quality: 'low' | 'medium' | 'high';
  status: 'recording' | 'processing' | 'ready' | 'failed';
  createdAt: Date;
  processedAt?: Date;
}

export interface BillingInfo {
  companyId: string;
  plan: 'basic' | 'premium' | 'enterprise';
  billingCycle: 'monthly' | 'yearly';
  currentUsage: {
    interviews: number;
    storage: number; // in GB
    recordingHours: number;
  };
  limits: {
    interviews: number;
    storage: number; // in GB
    recordingHours: number;
    concurrentSessions: number;
  };
  nextBillingDate: Date;
  amount: number;
  currency: string;
}