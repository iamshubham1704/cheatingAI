// Email validation
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.toLowerCase());
};

// Password validation
export const validatePassword = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  
  if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
    errors.push('Password must contain at least one special character');
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Name validation
export const validateName = (name: string): boolean => {
  return name.trim().length >= 2 && name.trim().length <= 50;
};

// Phone validation
export const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s-()]{10,}$/;
  return phoneRegex.test(phone);
};

// Required field validation
export const validateRequired = (value: any): boolean => {
  if (typeof value === 'string') {
    return value.trim().length > 0;
  }
  return value !== null && value !== undefined;
};

// URL validation
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

// File validation
export const validateFile = (
  file: File,
  maxSize: number,
  allowedTypes: string[]
): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];
  
  if (file.size > maxSize) {
    errors.push(`File size must be less than ${Math.round(maxSize / (1024 * 1024))}MB`);
  }
  
  if (!allowedTypes.includes(file.type)) {
    errors.push(`File type must be one of: ${allowedTypes.join(', ')}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Interview validation
export const validateInterviewData = (data: {
  title: string;
  description: string;
  scheduledAt: Date;
  duration: number;
  candidateId: string;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} => {
  const errors: Record<string, string> = {};
  
  if (!validateRequired(data.title)) {
    errors.title = 'Title is required';
  } else if (data.title.length > 100) {
    errors.title = 'Title must be less than 100 characters';
  }
  
  if (!validateRequired(data.description)) {
    errors.description = 'Description is required';
  } else if (data.description.length > 500) {
    errors.description = 'Description must be less than 500 characters';
  }
  
  if (!data.scheduledAt || data.scheduledAt < new Date()) {
    errors.scheduledAt = 'Scheduled time must be in the future';
  }
  
  if (!data.duration || data.duration < 15 || data.duration > 180) {
    errors.duration = 'Duration must be between 15 and 180 minutes';
  }
  
  if (!validateRequired(data.candidateId)) {
    errors.candidateId = 'Candidate is required';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Question validation
export const validateQuestion = (question: {
  question: string;
  type: string;
  difficulty: string;
  timeLimit?: number;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} => {
  const errors: Record<string, string> = {};
  
  if (!validateRequired(question.question)) {
    errors.question = 'Question text is required';
  } else if (question.question.length > 1000) {
    errors.question = 'Question must be less than 1000 characters';
  }
  
  if (!['technical', 'behavioral', 'general'].includes(question.type)) {
    errors.type = 'Invalid question type';
  }
  
  if (!['easy', 'medium', 'hard'].includes(question.difficulty)) {
    errors.difficulty = 'Invalid difficulty level';
  }
  
  if (question.timeLimit && (question.timeLimit < 1 || question.timeLimit > 30)) {
    errors.timeLimit = 'Time limit must be between 1 and 30 minutes';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Rating validation
export const validateRating = (rating: number): boolean => {
  return rating >= 1 && rating <= 5 && Number.isInteger(rating);
};

// Company data validation
export const validateCompanyData = (data: {
  name: string;
  domain: string;
  subscriptionPlan: string;
}): {
  isValid: boolean;
  errors: Record<string, string>;
} => {
  const errors: Record<string, string> = {};
  
  if (!validateRequired(data.name)) {
    errors.name = 'Company name is required';
  } else if (data.name.length > 100) {
    errors.name = 'Company name must be less than 100 characters';
  }
  
  if (!validateRequired(data.domain)) {
    errors.domain = 'Domain is required';
  } else if (!validateUrl(`https://${data.domain}`)) {
    errors.domain = 'Invalid domain format';
  }
  
  if (!['basic', 'premium', 'enterprise'].includes(data.subscriptionPlan)) {
    errors.subscriptionPlan = 'Invalid subscription plan';
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Form validation helper
export const validateForm = <T extends Record<string, any>>(
  data: T,
  rules: Record<keyof T, (value: any) => string | null>
): {
  isValid: boolean;
  errors: Record<keyof T, string>;
} => {
  const errors: Record<keyof T, string> = {} as Record<keyof T, string>;
  
  Object.keys(rules).forEach((key) => {
    const rule = rules[key as keyof T];
    const error = rule(data[key as keyof T]);
    if (error) {
      errors[key as keyof T] = error;
    }
  });
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// Common validation rules
export const validationRules = {
  required: (value: any): string | null => {
    return validateRequired(value) ? null : 'This field is required';
  },
  
  email: (value: string): string | null => {
    if (!validateRequired(value)) return 'Email is required';
    return validateEmail(value) ? null : 'Invalid email format';
  },
  
  password: (value: string): string | null => {
    if (!validateRequired(value)) return 'Password is required';
    const validation = validatePassword(value);
    return validation.isValid ? null : validation.errors[0];
  },
  
  name: (value: string): string | null => {
    if (!validateRequired(value)) return 'Name is required';
    return validateName(value) ? null : 'Name must be between 2 and 50 characters';
  },
  
  phone: (value: string): string | null => {
    if (!validateRequired(value)) return 'Phone number is required';
    return validatePhone(value) ? null : 'Invalid phone number format';
  },
  
  url: (value: string): string | null => {
    if (!validateRequired(value)) return 'URL is required';
    return validateUrl(value) ? null : 'Invalid URL format';
  },
  
  minLength: (min: number) => (value: string): string | null => {
    if (!validateRequired(value)) return 'This field is required';
    return value.length >= min ? null : `Must be at least ${min} characters`;
  },
  
  maxLength: (max: number) => (value: string): string | null => {
    if (!validateRequired(value)) return 'This field is required';
    return value.length <= max ? null : `Must be no more than ${max} characters`;
  },
  
  minValue: (min: number) => (value: number): string | null => {
    if (value === null || value === undefined) return 'This field is required';
    return value >= min ? null : `Must be at least ${min}`;
  },
  
  maxValue: (max: number) => (value: number): string | null => {
    if (value === null || value === undefined) return 'This field is required';
    return value <= max ? null : `Must be no more than ${max}`;
  },
  
  oneOf: (options: any[]) => (value: any): string | null => {
    if (!validateRequired(value)) return 'This field is required';
    return options.includes(value) ? null : `Must be one of: ${options.join(', ')}`;
  }
};