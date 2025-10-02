'use client';

import React, { useEffect, useState } from 'react';
import { useWebcam } from '@/hooks/useWebcam';
import { useScreenShare } from '@/hooks/useScreenShare';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Loader } from '@/components/common/Loader';
import { InterviewSession, Question } from '@/types/interview.types';

interface InterviewRoomProps {
  sessionId: string;
  isRecruiter?: boolean;
}

export const InterviewRoom: React.FC<InterviewRoomProps> = ({
  sessionId,
  isRecruiter = false
}) => {
  const { user } = useAuth();
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [showEndConfirm, setShowEndConfirm] = useState(false);

  const { connect, joinInterview, leaveInterview, isConnected } = useWebSocket();
  const webcam = useWebcam({ autoStart: true });
  const screenShare = useScreenShare();

  useEffect(() => {
    if (!user || !sessionId) return;

    const initializeRoom = async () => {
      try {
        if (!isConnected) {
          await connect();
        }
        joinInterview(sessionId, user.id, user.role);
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Failed to initialize interview room:', error);
        setConnectionStatus('error');
      }
    };

    initializeRoom();

    return () => {
      if (user) {
        leaveInterview(sessionId, user.id);
      }
    };
  }, [user, sessionId, isConnected, connect, joinInterview, leaveInterview]);

  const handleEndInterview = () => {
    setShowEndConfirm(true);
  };

  const confirmEndInterview = () => {
    if (user) {
      leaveInterview(sessionId, user.id);
    }
    window.location.href = isRecruiter ? '/dashboard' : '/results';
  };

  if (connectionStatus === 'connecting') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader size="lg" text="Connecting to interview room..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <div className="bg-gray-800 px-6 py-4 flex justify-between">
        <h1 className="text-xl font-semibold">Interview Room</h1>
        <Button variant="destructive" size="sm" onClick={handleEndInterview}>
          End Interview
        </Button>
      </div>

      <div className="p-6">
        <div className="bg-gray-800 rounded-lg p-4">
          <video
            ref={webcam.videoRef}
            autoPlay
            muted
            className="w-full h-64 bg-black rounded"
          />
        </div>
      </div>

      <Modal
        isOpen={showEndConfirm}
        onClose={() => setShowEndConfirm(false)}
        title="End Interview"
        size="sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setShowEndConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmEndInterview}>
              End Interview
            </Button>
          </>
        }
      >
        <p>Are you sure you want to end this interview?</p>
      </Modal>
    </div>
  );
};