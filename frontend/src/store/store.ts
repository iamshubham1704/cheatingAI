import { configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import authReducer from './slices/authSlice';
import interviewReducer from './slices/interviewSlice';
import monitoringReducer from './slices/monitoringSlice';

// Configure the store
export const store = configureStore({
  reducer: {
    auth: authReducer,
    interview: interviewReducer,
    monitoring: monitoringReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        // Ignore these action types
        ignoredActions: [
          'auth/setUser',
          'auth/loginSuccess',
          'interview/setInterviews',
          'interview/addInterview',
          'interview/updateInterview',
          'interview/setCurrentInterview',
          'monitoring/setActiveSessions',
          'monitoring/addActiveSession',
          'monitoring/updateActiveSession',
          'monitoring/setSelectedSession',
          'monitoring/addAlert',
          'monitoring/updateAlert',
          'monitoring/updateSystemHealth',
          'monitoring/setSystemHealth',
          'monitoring/setAnalytics',
          'monitoring/updateAnalytics',
        ],
        // Ignore these field paths in all actions
        ignoredActionsPaths: ['payload.createdAt', 'payload.updatedAt', 'payload.scheduledAt', 'payload.startedAt', 'payload.endedAt'],
        // Ignore these paths in the state
        ignoredPaths: [
          'auth.user.createdAt',
          'auth.user.updatedAt',
          'interview.currentInterview.createdAt',
          'interview.currentInterview.updatedAt',
          'interview.currentInterview.scheduledAt',
          'interview.currentInterview.startedAt',
          'interview.currentInterview.endedAt',
          'monitoring.systemHealth.lastCheck',
        ],
      },
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;

export default store;