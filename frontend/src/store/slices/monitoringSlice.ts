import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { 
  MonitoringState,
  MonitoringAlert,
  SystemHealth,
  AnalyticsData
} from '@/types/monitoring.types';
import { InterviewSession } from '@/types/interview.types';

const initialState: MonitoringState = {
  activeSessions: [],
  alerts: [],
  systemHealth: {
    serverStatus: 'healthy',
    databaseStatus: 'healthy',
    webrtcStatus: 'healthy',
    websocketStatus: 'healthy',
    activeSessions: 0,
    serverLoad: 0,
    memoryUsage: 0,
    responseTime: 0,
    lastCheck: new Date()
  },
  analytics: {
    totalInterviews: 0,
    completedInterviews: 0,
    averageRating: 0,
    averageDuration: 0,
    successRate: 0,
    popularPositions: [],
    recruitersActive: 0,
    candidatesActive: 0,
    peakHours: [],
    weeklyTrend: [],
    monthlyTrend: []
  },
  isMonitoring: false,
  selectedSession: null
};

const monitoringSlice = createSlice({
  name: 'monitoring',
  initialState,
  reducers: {
    // Monitoring state
    startMonitoring: (state) => {
      state.isMonitoring = true;
    },
    stopMonitoring: (state) => {
      state.isMonitoring = false;
    },

    // Active sessions
    setActiveSessions: (state, action: PayloadAction<InterviewSession[]>) => {
      state.activeSessions = action.payload;
    },
    addActiveSession: (state, action: PayloadAction<InterviewSession>) => {
      const existingIndex = state.activeSessions.findIndex(
        session => session.id === action.payload.id
      );
      if (existingIndex !== -1) {
        state.activeSessions[existingIndex] = action.payload;
      } else {
        state.activeSessions.push(action.payload);
      }
    },
    updateActiveSession: (state, action: PayloadAction<InterviewSession>) => {
      const index = state.activeSessions.findIndex(
        session => session.id === action.payload.id
      );
      if (index !== -1) {
        state.activeSessions[index] = action.payload;
      }
    },
    removeActiveSession: (state, action: PayloadAction<string>) => {
      state.activeSessions = state.activeSessions.filter(
        session => session.id !== action.payload
      );
      
      // Clear selected session if it matches
      if (state.selectedSession?.id === action.payload) {
        state.selectedSession = null;
      }
    },

    // Selected session
    setSelectedSession: (state, action: PayloadAction<InterviewSession | null>) => {
      state.selectedSession = action.payload;
    },

    // Alerts
    setAlerts: (state, action: PayloadAction<MonitoringAlert[]>) => {
      state.alerts = action.payload;
    },
    addAlert: (state, action: PayloadAction<MonitoringAlert>) => {
      state.alerts.unshift(action.payload);
      
      // Keep only recent 100 alerts
      if (state.alerts.length > 100) {
        state.alerts = state.alerts.slice(0, 100);
      }
    },
    updateAlert: (state, action: PayloadAction<MonitoringAlert>) => {
      const index = state.alerts.findIndex(
        alert => alert.id === action.payload.id
      );
      if (index !== -1) {
        state.alerts[index] = action.payload;
      }
    },
    removeAlert: (state, action: PayloadAction<string>) => {
      state.alerts = state.alerts.filter(
        alert => alert.id !== action.payload
      );
    },
    resolveAlert: (state, action: PayloadAction<{ id: string; resolvedBy: string }>) => {
      const alert = state.alerts.find(alert => alert.id === action.payload.id);
      if (alert) {
        alert.isResolved = true;
        alert.resolvedBy = action.payload.resolvedBy;
        alert.resolvedAt = new Date();
      }
    },
    clearResolvedAlerts: (state) => {
      state.alerts = state.alerts.filter(alert => !alert.isResolved);
    },

    // System health
    updateSystemHealth: (state, action: PayloadAction<Partial<SystemHealth>>) => {
      state.systemHealth = { ...state.systemHealth, ...action.payload };
    },
    setSystemHealth: (state, action: PayloadAction<SystemHealth>) => {
      state.systemHealth = action.payload;
    },

    // Analytics
    setAnalytics: (state, action: PayloadAction<AnalyticsData>) => {
      state.analytics = action.payload;
    },
    updateAnalytics: (state, action: PayloadAction<Partial<AnalyticsData>>) => {
      state.analytics = { ...state.analytics, ...action.payload };
    },

    // Session participant updates
    updateSessionParticipant: (state, action: PayloadAction<{
      sessionId: string;
      userId: string;
      updates: {
        isOnline?: boolean;
        hasVideo?: boolean;
        hasAudio?: boolean;
        isScreenSharing?: boolean;
      };
    }>) => {
      const { sessionId, userId, updates } = action.payload;
      
      // Update in active sessions
      const sessionIndex = state.activeSessions.findIndex(
        session => session.id === sessionId
      );
      if (sessionIndex !== -1) {
        const participantIndex = state.activeSessions[sessionIndex].participants.findIndex(
          participant => participant.userId === userId
        );
        if (participantIndex !== -1) {
          state.activeSessions[sessionIndex].participants[participantIndex] = {
            ...state.activeSessions[sessionIndex].participants[participantIndex],
            ...updates
          };
        }
      }
      
      // Update selected session if it matches
      if (state.selectedSession?.id === sessionId) {
        const participantIndex = state.selectedSession.participants.findIndex(
          participant => participant.userId === userId
        );
        if (participantIndex !== -1) {
          state.selectedSession.participants[participantIndex] = {
            ...state.selectedSession.participants[participantIndex],
            ...updates
          };
        }
      }
    },

    // Session status updates
    updateSessionStatus: (state, action: PayloadAction<{
      sessionId: string;
      status: InterviewSession['status'];
    }>) => {
      const { sessionId, status } = action.payload;
      
      // Update in active sessions
      const sessionIndex = state.activeSessions.findIndex(
        session => session.id === sessionId
      );
      if (sessionIndex !== -1) {
        state.activeSessions[sessionIndex].status = status;
        
        if (status === 'ended') {
          state.activeSessions[sessionIndex].endTime = new Date();
        }
      }
      
      // Update selected session if it matches
      if (state.selectedSession?.id === sessionId) {
        state.selectedSession.status = status;
        
        if (status === 'ended') {
          state.selectedSession.endTime = new Date();
        }
      }
    },

    // Bulk operations
    clearAllAlerts: (state) => {
      state.alerts = [];
    },
    clearAllSessions: (state) => {
      state.activeSessions = [];
      state.selectedSession = null;
    },

    // Reset state
    resetMonitoringState: () => initialState
  }
});

export const {
  startMonitoring,
  stopMonitoring,
  setActiveSessions,
  addActiveSession,
  updateActiveSession,
  removeActiveSession,
  setSelectedSession,
  setAlerts,
  addAlert,
  updateAlert,
  removeAlert,
  resolveAlert,
  clearResolvedAlerts,
  updateSystemHealth,
  setSystemHealth,
  setAnalytics,
  updateAnalytics,
  updateSessionParticipant,
  updateSessionStatus,
  clearAllAlerts,
  clearAllSessions,
  resetMonitoringState
} = monitoringSlice.actions;

export default monitoringSlice.reducer;