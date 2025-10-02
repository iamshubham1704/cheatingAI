import { apiClient, apiRequest } from './api';
import {
  Interview,
  InterviewSession,
  Question,
  InterviewResult,
  InterviewFilters,
  InterviewSettings
} from '@/types/interview.types';

export class InterviewService {
  // Get all interviews
  static async getInterviews(filters?: InterviewFilters): Promise<Interview[]> {
    return apiRequest(async () => {
      const params = filters ? { ...filters } : {};
      return apiClient.get('/interviews', { params });
    });
  }

  // Get interview by ID
  static async getInterviewById(id: string): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.get(`/interviews/${id}`);
    });
  }

  // Create new interview
  static async createInterview(data: Omit<Interview, 'id' | 'createdAt' | 'updatedAt'>): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.post('/interviews', data);
    });
  }

  // Update interview
  static async updateInterview(id: string, data: Partial<Interview>): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.put(`/interviews/${id}`, data);
    });
  }

  // Delete interview
  static async deleteInterview(id: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.delete(`/interviews/${id}`);
    });
  }

  // Schedule interview
  static async scheduleInterview(data: {
    title: string;
    description: string;
    candidateId: string;
    scheduledAt: Date;
    duration: number;
    type: Interview['type'];
    position: string;
  }): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.post('/interviews/schedule', data);
    });
  }

  // Reschedule interview
  static async rescheduleInterview(
    id: string,
    data: { scheduledAt: Date; duration?: number }
  ): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.patch(`/interviews/${id}/reschedule`, data);
    });
  }

  // Cancel interview
  static async cancelInterview(id: string, reason?: string): Promise<Interview> {
    return apiRequest(async () => {
      return apiClient.patch(`/interviews/${id}/cancel`, { reason });
    });
  }

  // Start interview session
  static async startInterview(id: string): Promise<InterviewSession> {
    return apiRequest(async () => {
      return apiClient.post(`/interviews/${id}/start`);
    });
  }

  // End interview session
  static async endInterview(sessionId: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/end`);
    });
  }

  // Join interview session
  static async joinInterview(sessionId: string): Promise<InterviewSession> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/join`);
    });
  }

  // Leave interview session
  static async leaveInterview(sessionId: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/leave`);
    });
  }

  // Get interview session
  static async getSession(sessionId: string): Promise<InterviewSession> {
    return apiRequest(async () => {
      return apiClient.get(`/sessions/${sessionId}`);
    });
  }

  // Update session settings
  static async updateSessionSettings(
    sessionId: string,
    settings: Partial<InterviewSettings>
  ): Promise<InterviewSession> {
    return apiRequest(async () => {
      return apiClient.patch(`/sessions/${sessionId}/settings`, settings);
    });
  }

  // Get questions for interview
  static async getQuestions(interviewId: string): Promise<Question[]> {
    return apiRequest(async () => {
      return apiClient.get(`/interviews/${interviewId}/questions`);
    });
  }

  // Add question to interview
  static async addQuestion(
    interviewId: string,
    data: Omit<Question, 'id' | 'interviewId' | 'createdAt' | 'isAnswered'>
  ): Promise<Question> {
    return apiRequest(async () => {
      return apiClient.post(`/interviews/${interviewId}/questions`, data);
    });
  }

  // Update question
  static async updateQuestion(
    questionId: string,
    data: Partial<Question>
  ): Promise<Question> {
    return apiRequest(async () => {
      return apiClient.put(`/questions/${questionId}`, data);
    });
  }

  // Delete question
  static async deleteQuestion(questionId: string): Promise<void> {
    return apiRequest(async () => {
      return apiClient.delete(`/questions/${questionId}`);
    });
  }

  // Submit answer to question
  static async submitAnswer(
    sessionId: string,
    questionId: string,
    answer: string
  ): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/questions/${questionId}/answer`, {
        answer
      });
    });
  }

  // Rate question answer
  static async rateAnswer(
    questionId: string,
    rating: number,
    feedback?: string
  ): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post(`/questions/${questionId}/rate`, {
        rating,
        feedback
      });
    });
  }

  // Move to next question
  static async nextQuestion(sessionId: string): Promise<Question | null> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/next-question`);
    });
  }

  // Move to previous question
  static async previousQuestion(sessionId: string): Promise<Question | null> {
    return apiRequest(async () => {
      return apiClient.post(`/sessions/${sessionId}/previous-question`);
    });
  }

  // Get interview results
  static async getResults(interviewId: string): Promise<InterviewResult> {
    return apiRequest(async () => {
      return apiClient.get(`/interviews/${interviewId}/results`);
    });
  }

  // Submit interview feedback
  static async submitFeedback(
    interviewId: string,
    data: {
      overallRating: number;
      overallFeedback: string;
      technicalRating?: number;
      behavioralRating?: number;
      communicationRating?: number;
      recommendation: InterviewResult['recommendation'];
      notes: string;
    }
  ): Promise<InterviewResult> {
    return apiRequest(async () => {
      return apiClient.post(`/interviews/${interviewId}/feedback`, data);
    });
  }

  // Get candidate interviews
  static async getCandidateInterviews(candidateId: string): Promise<Interview[]> {
    return apiRequest(async () => {
      return apiClient.get(`/candidates/${candidateId}/interviews`);
    });
  }

  // Get recruiter interviews
  static async getRecruiterInterviews(recruiterId: string): Promise<Interview[]> {
    return apiRequest(async () => {
      return apiClient.get(`/recruiters/${recruiterId}/interviews`);
    });
  }

  // Upload interview recording
  static async uploadRecording(
    sessionId: string,
    file: File,
    type: 'video' | 'audio' | 'screen',
    onProgress?: (progress: number) => void
  ): Promise<{ url: string }> {
    return apiRequest(async () => {
      return apiClient.upload(
        `/sessions/${sessionId}/recording?type=${type}`,
        file,
        onProgress
      );
    });
  }

  // Get interview recordings
  static async getRecordings(interviewId: string): Promise<{
    video?: string;
    audio?: string;
    screen?: string;
  }> {
    return apiRequest(async () => {
      return apiClient.get(`/interviews/${interviewId}/recordings`);
    });
  }

  // Download interview recording
  static async downloadRecording(
    interviewId: string,
    type: 'video' | 'audio' | 'screen'
  ): Promise<void> {
    return apiClient.download(
      `/interviews/${interviewId}/recordings/${type}/download`,
      `interview-${interviewId}-${type}.${type === 'video' ? 'mp4' : 'mp3'}`
    );
  }

  // Get interview analytics
  static async getAnalytics(filters?: {
    startDate?: Date;
    endDate?: Date;
    recruiterId?: string;
  }): Promise<{
    totalInterviews: number;
    completedInterviews: number;
    averageRating: number;
    averageDuration: number;
    successRate: number;
    interviewsByType: Record<string, number>;
    interviewsByStatus: Record<string, number>;
    trendsData: Array<{ date: string; count: number }>;
  }> {
    return apiRequest(async () => {
      const params = filters ? { ...filters } : {};
      return apiClient.get('/interviews/analytics', { params });
    });
  }

  // Send interview invitation
  static async sendInvitation(
    interviewId: string,
    candidateEmail: string,
    message?: string
  ): Promise<void> {
    return apiRequest(async () => {
      return apiClient.post(`/interviews/${interviewId}/invite`, {
        candidateEmail,
        message
      });
    });
  }

  // Get interview invitation status
  static async getInvitationStatus(interviewId: string): Promise<{
    sent: boolean;
    sentAt?: Date;
    opened: boolean;
    openedAt?: Date;
    responded: boolean;
    respondedAt?: Date;
  }> {
    return apiRequest(async () => {
      return apiClient.get(`/interviews/${interviewId}/invitation-status`);
    });
  }
}