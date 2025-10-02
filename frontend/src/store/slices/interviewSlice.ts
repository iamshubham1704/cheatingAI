import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { 
  Interview, 
  InterviewState, 
  InterviewFilters,
  InterviewSession,
  Question 
} from '@/types/interview.types';

const initialState: InterviewState = {
  currentInterview: null,
  interviews: [],
  isLoading: false,
  error: null,
  filters: {}
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    // Loading states
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },

    // Interview management
    setInterviews: (state, action: PayloadAction<Interview[]>) => {
      state.interviews = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    addInterview: (state, action: PayloadAction<Interview>) => {
      state.interviews.unshift(action.payload);
    },
    updateInterview: (state, action: PayloadAction<Interview>) => {
      const index = state.interviews.findIndex(
        interview => interview.id === action.payload.id
      );
      if (index !== -1) {
        state.interviews[index] = action.payload;
      }
      
      // Update current interview if it matches
      if (state.currentInterview?.id === action.payload.id) {
        state.currentInterview = action.payload;
      }
    },
    removeInterview: (state, action: PayloadAction<string>) => {
      state.interviews = state.interviews.filter(
        interview => interview.id !== action.payload
      );
      
      // Clear current interview if it matches
      if (state.currentInterview?.id === action.payload) {
        state.currentInterview = null;
      }
    },

    // Current interview
    setCurrentInterview: (state, action: PayloadAction<Interview | null>) => {
      state.currentInterview = action.payload;
    },
    updateCurrentInterviewStatus: (state, action: PayloadAction<Interview['status']>) => {
      if (state.currentInterview) {
        state.currentInterview.status = action.payload;
        
        // Also update in interviews array
        const index = state.interviews.findIndex(
          interview => interview.id === state.currentInterview!.id
        );
        if (index !== -1) {
          state.interviews[index].status = action.payload;
        }
      }
    },

    // Filters
    setFilters: (state, action: PayloadAction<InterviewFilters>) => {
      state.filters = action.payload;
    },
    updateFilters: (state, action: PayloadAction<Partial<InterviewFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {};
    },

    // Interview session management
    startInterviewSession: (state, action: PayloadAction<string>) => {
      const interview = state.interviews.find(i => i.id === action.payload);
      if (interview) {
        interview.status = 'in-progress';
        interview.startedAt = new Date();
      }
      
      if (state.currentInterview?.id === action.payload) {
        state.currentInterview.status = 'in-progress';
        state.currentInterview.startedAt = new Date();
      }
    },
    endInterviewSession: (state, action: PayloadAction<string>) => {
      const interview = state.interviews.find(i => i.id === action.payload);
      if (interview) {
        interview.status = 'completed';
        interview.endedAt = new Date();
      }
      
      if (state.currentInterview?.id === action.payload) {
        state.currentInterview.status = 'completed';
        state.currentInterview.endedAt = new Date();
      }
    },

    // Bulk operations
    setInterviewsLoading: (state) => {
      state.isLoading = true;
      state.error = null;
    },
    setInterviewsSuccess: (state, action: PayloadAction<Interview[]>) => {
      state.interviews = action.payload;
      state.isLoading = false;
      state.error = null;
    },
    setInterviewsFailure: (state, action: PayloadAction<string>) => {
      state.isLoading = false;
      state.error = action.payload;
    },

    // Reset state
    resetInterviewState: () => initialState
  }
});

export const {
  setLoading,
  setError,
  clearError,
  setInterviews,
  addInterview,
  updateInterview,
  removeInterview,
  setCurrentInterview,
  updateCurrentInterviewStatus,
  setFilters,
  updateFilters,
  clearFilters,
  startInterviewSession,
  endInterviewSession,
  setInterviewsLoading,
  setInterviewsSuccess,
  setInterviewsFailure,
  resetInterviewState
} = interviewSlice.actions;

export default interviewSlice.reducer;