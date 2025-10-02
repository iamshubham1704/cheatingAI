import { User } from './user.types';

export interface Interview {
  id: string;
  title: string;
  description: string;
  recruiterId: string;
  candidateId: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled';
  scheduledAt: Date;
  startedAt?: Date;
  endedAt?: Date;
  duration: number; // in minutes
  type: 'technical' | 'behavioral' | 'cultural-fit' | 'panel';
  position: string;
  company: string;
  meetingLink?: string;
  recordingUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewState {
  currentInterview: Interview | null;
  interviews: Interview[];
  isLoading: boolean;
  error: string | null;
  filters: InterviewFilters;
}

export interface InterviewFilters {
  status?: Interview['status'];
  type?: Interview['type'];
  dateRange?: {
    start: Date;
    end: Date;
  };
  search?: string;
}

export interface Question {
  id: string;
  interviewId: string;
  question: string;
  type: 'technical' | 'behavioral' | 'general';
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  expectedAnswer?: string;
  timeLimit?: number; // in minutes
  order: number;
  isAnswered: boolean;
  answer?: string;
  rating?: number; // 1-5
  feedback?: string;
  createdAt: Date;
}

export interface InterviewSession {
  id: string;
  interviewId: string;
  candidateId: string;
  recruiterId: string;
  status: 'waiting' | 'active' | 'paused' | 'ended';
  startTime: Date;
  endTime?: Date;
  currentQuestion?: Question;
  questions: Question[];
  settings: InterviewSettings;
  participants: SessionParticipant[];
}

export interface InterviewSettings {
  recordVideo: boolean;
  recordAudio: boolean;
  recordScreen: boolean;
  allowScreenShare: boolean;
  timePerQuestion: number;
  autoMoveToNext: boolean;
  showTimer: boolean;
  enableChat: boolean;
  detectCheating: boolean;
}

export interface SessionParticipant {
  userId: string;
  user: User;
  role: 'interviewer' | 'candidate' | 'observer';
  joinedAt: Date;
  leftAt?: Date;
  isOnline: boolean;
  hasVideo: boolean;
  hasAudio: boolean;
  isScreenSharing: boolean;
}

export interface InterviewResult {
  id: string;
  interviewId: string;
  candidateId: string;
  overallRating: number; // 1-5
  overallFeedback: string;
  technicalRating?: number;
  behavioralRating?: number;
  communicationRating?: number;
  questionResults: QuestionResult[];
  recommendation: 'strong-hire' | 'hire' | 'no-hire' | 'strong-no-hire';
  notes: string;
  createdAt: Date;
}

export interface QuestionResult {
  questionId: string;
  question: Question;
  answer: string;
  rating: number;
  feedback: string;
  timeSpent: number; // in seconds
  flags: string[]; // cheating detection flags
}