'use client';

import React, { useState } from 'react';
import { Button } from '@/components/common/Button';
import { Question } from '@/types/interview.types';

interface QuestionPanelProps {
  currentQuestion: Question | null;
  onAnswerSubmit: (answer: string) => void;
  isRecruiter?: boolean;
  sessionId: string;
}

export const QuestionPanel: React.FC<QuestionPanelProps> = ({
  currentQuestion,
  onAnswerSubmit,
  isRecruiter = false,
  sessionId
}) => {
  const [answer, setAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!answer.trim()) return;
    
    setIsSubmitting(true);
    try {
      await onAnswerSubmit(answer);
      setAnswer('');
    } catch (error) {
      console.error('Failed to submit answer:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!currentQuestion) {
    return (
      <div className="p-6 text-center">
        <div className="text-gray-400 mb-4">
          <svg className="w-12 h-12 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
          </svg>
          <p>Waiting for question...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 h-full flex flex-col">
      {/* Question Header */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-400">Question {currentQuestion.order}</span>
          <span className={`px-2 py-1 text-xs rounded-full ${
            currentQuestion.difficulty === 'easy' ? 'bg-green-100 text-green-800' :
            currentQuestion.difficulty === 'medium' ? 'bg-yellow-100 text-yellow-800' :
            'bg-red-100 text-red-800'
          }`}>
            {currentQuestion.difficulty}
          </span>
        </div>
        
        <h3 className="text-lg font-semibold text-white mb-2">
          {currentQuestion.question}
        </h3>
        
        <div className="flex items-center space-x-4 text-sm text-gray-400">
          <span className="capitalize">{currentQuestion.type}</span>
          {currentQuestion.timeLimit && (
            <span>⏱️ {currentQuestion.timeLimit} min</span>
          )}
        </div>
      </div>

      {/* Answer Section */}
      {!isRecruiter && (
        <div className="flex-1 flex flex-col">
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Your Answer
          </label>
          
          <textarea
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            placeholder="Type your answer here..."
            rows={8}
            className="flex-1 w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
          />
          
          <div className="mt-4 flex justify-between items-center">
            <span className="text-sm text-gray-400">
              {answer.length} characters
            </span>
            
            <Button
              onClick={handleSubmit}
              loading={isSubmitting}
              disabled={!answer.trim() || isSubmitting}
            >
              Submit Answer
            </Button>
          </div>
        </div>
      )}

      {/* Recruiter View */}
      {isRecruiter && (
        <div className="flex-1">
          <div className="bg-gray-700 rounded-lg p-4">
            <h4 className="font-medium text-white mb-2">Expected Answer</h4>
            <p className="text-gray-300 text-sm">
              {currentQuestion.expectedAnswer || 'No expected answer provided'}
            </p>
          </div>
          
          {currentQuestion.isAnswered && (
            <div className="mt-4 bg-gray-700 rounded-lg p-4">
              <h4 className="font-medium text-white mb-2">Candidate's Answer</h4>
              <p className="text-gray-300 text-sm">
                {currentQuestion.answer || 'No answer provided'}
              </p>
              
              {currentQuestion.rating && (
                <div className="mt-3 flex items-center">
                  <span className="text-sm text-gray-400 mr-2">Rating:</span>
                  <div className="flex space-x-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg
                        key={star}
                        className={`w-4 h-4 ${
                          star <= currentQuestion.rating! 
                            ? 'text-yellow-400' 
                            : 'text-gray-600'
                        }`}
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                      </svg>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};