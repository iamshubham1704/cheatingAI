// API Configuration
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3001/api';
export const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_BASE_URL || 'ws://localhost:3001';

// Interview Configuration
export const INTERVIEW_CONSTANTS = {
  MAX_DURATION: 120, // minutes
  MIN_DURATION: 15, // minutes
  DEFAULT_DURATION: 60, // minutes
  QUESTION_TIME_LIMIT: 10, // minutes
  MAX_QUESTIONS: 20,
  MIN_QUESTIONS: 1,
  RATING_SCALE: {
    MIN: 1,
    MAX: 5
  }
} as const;

// Video/Audio Configuration
export const MEDIA_CONSTRAINTS = {
  video: {
    width: { ideal: 1280 },
    height: { ideal: 720 },
    frameRate: { ideal: 30 }
  },
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    sampleRate: 44100
  }
} as const;

// WebRTC Configuration
export const WEBRTC_CONFIG = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' }
  ],
  iceCandidatePoolSize: 10
} as const;

// File Upload Configuration
export const FILE_UPLOAD = {
  MAX_SIZE: 10 * 1024 * 1024, // 10MB
  ALLOWED_TYPES: ['image/jpeg', 'image/png', 'application/pdf', 'text/plain'],
  ALLOWED_EXTENSIONS: ['.jpg', '.jpeg', '.png', '.pdf', '.txt']
} as const;

// User Roles and Permissions
export const USER_ROLES = {
  ADMIN: 'admin',
  RECRUITER: 'recruiter',
  CANDIDATE: 'candidate'
} as const;

export const PERMISSIONS = {
  MANAGE_USERS: 'manage_users',
  MANAGE_INTERVIEWS: 'manage_interviews',
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_BILLING: 'manage_billing',
  MANAGE_SETTINGS: 'manage_settings',
  CONDUCT_INTERVIEWS: 'conduct_interviews',
  VIEW_RECORDINGS: 'view_recordings'
} as const;

// Interview Status
export const INTERVIEW_STATUS = {
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const;

// Question Types
export const QUESTION_TYPES = {
  TECHNICAL: 'technical',
  BEHAVIORAL: 'behavioral',
  GENERAL: 'general'
} as const;

// Alert Types
export const ALERT_TYPES = {
  CHEATING: 'cheating',
  TECHNICAL: 'technical',
  BEHAVIOR: 'behavior',
  SYSTEM: 'system'
} as const;

// Alert Severity
export const ALERT_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical'
} as const;

// Subscription Plans
export const SUBSCRIPTION_PLANS = {
  BASIC: 'basic',
  PREMIUM: 'premium',
  ENTERPRISE: 'enterprise'
} as const;

// Plan Limits
export const PLAN_LIMITS = {
  [SUBSCRIPTION_PLANS.BASIC]: {
    interviews: 50,
    storage: 10, // GB
    recordingHours: 20,
    concurrentSessions: 3
  },
  [SUBSCRIPTION_PLANS.PREMIUM]: {
    interviews: 200,
    storage: 50, // GB
    recordingHours: 100,
    concurrentSessions: 10
  },
  [SUBSCRIPTION_PLANS.ENTERPRISE]: {
    interviews: -1, // unlimited
    storage: 200, // GB
    recordingHours: -1, // unlimited
    concurrentSessions: 50
  }
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
  USER_DATA: 'user_data',
  THEME: 'theme',
  LANGUAGE: 'language',
  INTERVIEW_SETTINGS: 'interview_settings'
} as const;

// Route Paths
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  INTERVIEW: '/interview',
  RESULTS: '/results',
  ADMIN: '/admin',
  SETTINGS: '/settings',
  PROFILE: '/profile'
} as const;

// WebSocket Events
export const WS_EVENTS = {
  // Connection Events
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  
  // Interview Events
  JOIN_INTERVIEW: 'join_interview',
  LEAVE_INTERVIEW: 'leave_interview',
  START_INTERVIEW: 'start_interview',
  END_INTERVIEW: 'end_interview',
  QUESTION_CHANGE: 'question_change',
  
  // Media Events
  VIDEO_TOGGLE: 'video_toggle',
  AUDIO_TOGGLE: 'audio_toggle',
  SCREEN_SHARE_START: 'screen_share_start',  
  SCREEN_SHARE_STOP: 'screen_share_stop',
  
  // Monitoring Events
  MONITORING_DATA: 'monitoring_data',
  ALERT_CREATED: 'alert_created',
  CHEATING_DETECTED: 'cheating_detected',
  
  // Chat Events
  MESSAGE_SENT: 'message_sent',
  MESSAGE_RECEIVED: 'message_received'
} as const;