'use client';

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Loader } from '@/components/common/Loader';
import { Interview } from '@/types/interview.types';
import { InterviewService } from '@/services/interview.service';

export default function DashboardPage() {
  const { user, isAuthenticated } = useAuth();
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isAuthenticated) {
      window.location.href = '/login';
      return;
    }

    const fetchInterviews = async () => {
      try {
        setIsLoading(true);
        const data = await InterviewService.getInterviews();
        setInterviews(data);
      } catch (err: any) {
        setError(err.message || 'Failed to load interviews');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInterviews();
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" text="Loading dashboard..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600">Welcome back, {user?.name}</p>
            </div>
            <Button onClick={() => window.location.href = '/interview/new'}>
              New Interview
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
            {error}
          </div>
        ) : (
          <div className="bg-white shadow rounded-lg">
            <div className="px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-medium text-gray-900">Recent Interviews</h2>
            </div>
            
            <div className="divide-y divide-gray-200">
              {interviews.length === 0 ? (
                <div className="px-6 py-12 text-center">
                  <p className="text-gray-500">No interviews scheduled</p>
                </div>
              ) : (
                interviews.map((interview) => (
                  <div key={interview.id} className="px-6 py-4 flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">{interview.title}</h3>
                      <p className="text-sm text-gray-500">{interview.position}</p>
                      <p className="text-xs text-gray-400">
                        {new Date(interview.scheduledAt).toLocaleDateString()}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        interview.status === 'scheduled' ? 'bg-blue-100 text-blue-800' :
                        interview.status === 'in-progress' ? 'bg-green-100 text-green-800' :
                        interview.status === 'completed' ? 'bg-gray-100 text-gray-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {interview.status}
                      </span>
                      
                      {interview.status === 'scheduled' && (
                        <Button
                          size="sm"
                          onClick={() => window.location.href = `/interview/${interview.id}`}
                        >
                          Join
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}