export interface User {
  id: string;
  email: string;
  name: string;
  role: 'admin' | 'recruiter' | 'candidate';
  companyId?: string;
  avatar?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'recruiter' | 'candidate';
  companyId?: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  subscriptionPlan: 'basic' | 'premium' | 'enterprise';
  maxInterviews: number;
  usedInterviews: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface Recruiter extends User {
  role: 'recruiter';
  company: Company;
  permissions: string[];
}

export interface Candidate extends User {
  role: 'candidate';
  resume?: string;
  skills: string[];
  experience: number;
}