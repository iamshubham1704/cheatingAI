'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Loader } from '@/components/common/Loader';
import { InterviewResult } from '@/types/interview.types';
import { InterviewService } from '@/services/interview.service';

interface ResultsPageProps {
  params: { interviewId: string };
}

export default function ResultsPage({ params }: ResultsPageProps) {
  const { user, isAuthenticated } = useAuth();
  const [results, setResults] = useState<InterviewResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    const fetchResults = async () => {
      try {
        setIsLoading(true);
        const data = await InterviewService.getResults(params.interviewId);
        setResults(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load results');
      } finally {
        setIsLoading(false);
      }
    };

    if (params.interviewId) {
      fetchResults();
    }
  }, [params.interviewId, isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" text="Loading results..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <Button onClick={() => window.location.href = '/dashboard'}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  if (!results) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">No Results Found</h2>
          <p className="text-gray-600 mb-6">Results for this interview are not available yet.</p>
          <Button onClick={() => window.location.href = '/dashboard'}>
            Back to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  const getRatingStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <svg
        key={i}
        className={`w-5 h-5 ${i < rating ? 'text-yellow-400' : 'text-gray-300'}`}
        fill="currentColor"
        viewBox="0 0 20 20"
      >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
      </svg>
    ));
  };

  const getRecommendationColor = (recommendation: string) => {
    switch (recommendation) {
      case 'strong-hire':
        return 'bg-green-100 text-green-800';
      case 'hire':
        return 'bg-blue-100 text-blue-800';
      case 'no-hire':
        return 'bg-red-100 text-red-800';
      case 'strong-no-hire':
        return 'bg-red-200 text-red-900';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-gray-900">Interview Results</h1>
              <Button
                variant="outline"
                onClick={() => window.location.href = '/dashboard'}
              >
                Back to Dashboard
              </Button>
            </div>
          </div>
          
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="flex justify-center mb-2">
                  {getRatingStars(results.overallRating)}
                </div>
                <p className="text-sm text-gray-500">Overall Rating</p>
                <p className="text-2xl font-bold text-gray-900">{results.overallRating}/5</p>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-gray-500">Recommendation</p>
                <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-1 ${getRecommendationColor(results.recommendation)}`}>
                  {results.recommendation.replace('-', ' ')}
                </span>
              </div>
              
              <div className="text-center">
                <p className="text-sm text-gray-500">Date</p>
                <p className="text-lg font-medium text-gray-900">
                  {new Date(results.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Ratings Breakdown */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Performance Breakdown</h2>
          </div>
          
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {results.technicalRating && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Technical Skills</p>
                  <div className="flex items-center mt-1">
                    <div className="flex mr-2">
                      {getRatingStars(results.technicalRating)}
                    </div>
                    <span className="text-sm text-gray-600">{results.technicalRating}/5</span>
                  </div>
                </div>
              )}
              
              {results.behavioralRating && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Behavioral</p>
                  <div className="flex items-center mt-1">
                    <div className="flex mr-2">
                      {getRatingStars(results.behavioralRating)}
                    </div>
                    <span className="text-sm text-gray-600">{results.behavioralRating}/5</span>
                  </div>
                </div>
              )}
              
              {results.communicationRating && (
                <div>
                  <p className="text-sm font-medium text-gray-700">Communication</p>
                  <div className="flex items-center mt-1">
                    <div className="flex mr-2">
                      {getRatingStars(results.communicationRating)}
                    </div>
                    <span className="text-sm text-gray-600">{results.communicationRating}/5</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Feedback */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Feedback</h2>
          </div>
          
          <div className="px-6 py-4">
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap">{results.overallFeedback}</p>
              
              {results.notes && (
                <div className="mt-6">
                  <h3 className="text-md font-medium text-gray-900 mb-2">Additional Notes</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{results.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}