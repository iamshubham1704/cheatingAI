'use client';

import React from 'react';
import { InterviewRoom } from '@/components/interview/InterviewRoom';

interface InterviewPageProps {
  params: { sessionId: string };
}

export default function InterviewPage({ params }: InterviewPageProps) {
  return (
    <InterviewRoom 
      sessionId={params.sessionId}
      isRecruiter={false}
    />
  );
}