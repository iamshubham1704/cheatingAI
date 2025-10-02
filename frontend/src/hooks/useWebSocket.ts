import { useEffect, useCallback, useRef } from 'react';
import { wsService } from '@/services/websocket.service';

interface UseWebSocketOptions {
  autoConnect?: boolean;
  reconnectOnMount?: boolean;
}

export const useWebSocket = (options: UseWebSocketOptions = {}) => {
  const { autoConnect = true, reconnectOnMount = true } = options;
  const reconnectTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Connection management
  const connect = useCallback(async (): Promise<void> => {
    try {
      await wsService.connect();
      console.log('WebSocket connected successfully');
    } catch (error) {
      console.error('Failed to connect to WebSocket:', error);
      throw error;
    }
  }, []);

  const disconnect = useCallback((): void => {
    wsService.disconnect();
    
    // Clear reconnect timeout
    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
    }
  }, []);

  const reconnect = useCallback(async (): Promise<void> => {
    disconnect();
    
    // Wait a bit before reconnecting
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    try {
      await connect();
    } catch (error) {
      console.error('Reconnection failed:', error);
      
      // Schedule another reconnect attempt
      reconnectTimeoutRef.current = setTimeout(() => {
        reconnect();
      }, 5000);
    }
  }, [connect, disconnect]);

  // Interview room management
  const joinInterview = useCallback((interviewId: string, userId: string, userRole: string): void => {
    wsService.joinInterview(interviewId, userId, userRole);
  }, []);

  const leaveInterview = useCallback((interviewId: string, userId: string): void => {
    wsService.leaveInterview(interviewId, userId);
  }, []);

  const startInterview = useCallback((interviewId: string): void => {
    wsService.startInterview(interviewId);
  }, []);

  const endInterview = useCallback((interviewId: string): void => {
    wsService.endInterview(interviewId);
  }, []);

  // Question management
  const changeQuestion = useCallback((interviewId: string, questionId: string): void => {
    wsService.changeQuestion(interviewId, questionId);
  }, []);

  // Media controls
  const toggleVideo = useCallback((interviewId: string, userId: string, enabled: boolean): void => {
    wsService.toggleVideo(interviewId, userId, enabled);
  }, []);

  const toggleAudio = useCallback((interviewId: string, userId: string, enabled: boolean): void => {
    wsService.toggleAudio(interviewId, userId, enabled);
  }, []);

  const startScreenShare = useCallback((interviewId: string, userId: string): void => {
    wsService.startScreenShare(interviewId, userId);
  }, []);

  const stopScreenShare = useCallback((interviewId: string, userId: string): void => {
    wsService.stopScreenShare(interviewId, userId);
  }, []);

  // Messaging
  const sendMessage = useCallback((interviewId: string, message: string, userId: string): void => {
    wsService.sendMessage(interviewId, message, userId);
  }, []);

  // Monitoring
  const sendMonitoringData = useCallback((data: any): void => {
    wsService.sendMonitoringData(data);
  }, []);

  // Event listeners
  const onInterviewJoined = useCallback((callback: (data: any) => void) => {
    wsService.onInterviewJoined(callback);
    
    // Return cleanup function
    return () => wsService.off('interview_joined', callback);
  }, []);

  const onInterviewLeft = useCallback((callback: (data: any) => void) => {
    wsService.onInterviewLeft(callback);
    return () => wsService.off('interview_left', callback);
  }, []);

  const onInterviewStarted = useCallback((callback: (data: any) => void) => {
    wsService.onInterviewStarted(callback);
    return () => wsService.off('interview_started', callback);
  }, []);

  const onInterviewEnded = useCallback((callback: (data: any) => void) => {
    wsService.onInterviewEnded(callback);
    return () => wsService.off('interview_ended', callback);
  }, []);

  const onQuestionChanged = useCallback((callback: (data: any) => void) => {
    wsService.onQuestionChanged(callback);
    return () => wsService.off('question_changed', callback);
  }, []);

  const onVideoToggled = useCallback((callback: (data: any) => void) => {
    wsService.onVideoToggled(callback);
    return () => wsService.off('video_toggled', callback);
  }, []);

  const onAudioToggled = useCallback((callback: (data: any) => void) => {
    wsService.onAudioToggled(callback);
    return () => wsService.off('audio_toggled', callback);
  }, []);

  const onScreenShareStarted = useCallback((callback: (data: any) => void) => {
    wsService.onScreenShareStarted(callback);
    return () => wsService.off('screen_share_started', callback);
  }, []);

  const onScreenShareStopped = useCallback((callback: (data: any) => void) => {
    wsService.onScreenShareStopped(callback);
    return () => wsService.off('screen_share_stopped', callback);
  }, []);

  const onMessageReceived = useCallback((callback: (data: any) => void) => {
    wsService.onMessageReceived(callback);
    return () => wsService.off('message_received', callback);
  }, []);

  const onMonitoringAlert = useCallback((callback: (data: any) => void) => {
    wsService.onMonitoringAlert(callback);
    return () => wsService.off('alert_created', callback);
  }, []);

  const onCheatingDetected = useCallback((callback: (data: any) => void) => {
    wsService.onCheatingDetected(callback);
    return () => wsService.off('cheating_detected', callback);
  }, []);

  const onUserStatusChanged = useCallback((callback: (data: any) => void) => {
    wsService.onUserStatusChanged(callback);
    return () => wsService.off('user_status_changed', callback);
  }, []);

  // Connection status
  const isConnected = wsService.isConnected();
  const connectionStatus = wsService.getConnectionStatus();

  // Auto-connect effect
  useEffect(() => {
    if (autoConnect && !isConnected) {
      connect().catch(error => {
        console.error('Auto-connect failed:', error);
      });
    }
  }, [autoConnect, isConnected, connect]);

  // Reconnect on mount if needed
  useEffect(() => {
    if (reconnectOnMount && !isConnected) {
      reconnect().catch(error => {
        console.error('Reconnect on mount failed:', error);
      });
    }
  }, [reconnectOnMount, isConnected, reconnect]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      wsService.removeAllListeners();
    };
  }, []);

  return {
    // Connection management
    connect,
    disconnect,
    reconnect,
    isConnected,
    connectionStatus,
    
    // Interview management
    joinInterview,
    leaveInterview,
    startInterview,
    endInterview,
    
    // Question management
    changeQuestion,
    
    // Media controls
    toggleVideo,
    toggleAudio,
    startScreenShare,
    stopScreenShare,
    
    // Messaging
    sendMessage,
    
    // Monitoring
    sendMonitoringData,
    
    // Event listeners
    onInterviewJoined,
    onInterviewLeft,
    onInterviewStarted,
    onInterviewEnded,
    onQuestionChanged,
    onVideoToggled,
    onAudioToggled,
    onScreenShareStarted,
    onScreenShareStopped,
    onMessageReceived,
    onMonitoringAlert,
    onCheatingDetected,
    onUserStatusChanged
  };
};