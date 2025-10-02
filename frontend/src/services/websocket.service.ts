import { io, Socket } from 'socket.io-client';
import { WS_BASE_URL, WS_EVENTS, STORAGE_KEYS } from '@/utils/constants';
import { storage } from '@/utils/helpers';

export class WebSocketService {
  private static instance: WebSocketService;
  private socket: Socket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private isConnecting = false;

  private constructor() {}

  static getInstance(): WebSocketService {
    if (!WebSocketService.instance) {
      WebSocketService.instance = new WebSocketService();
    }
    return WebSocketService.instance;
  }

  // Connect to WebSocket server
  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.socket?.connected) {
        resolve();
        return;
      }

      if (this.isConnecting) {
        return;
      }

      this.isConnecting = true;
      const token = storage.get<string>(STORAGE_KEYS.AUTH_TOKEN);

      if (!token) {
        this.isConnecting = false;
        reject(new Error('No authentication token found'));
        return;
      }

      this.socket = io(WS_BASE_URL, {
        auth: {
          token
        },
        transports: ['websocket', 'polling'],
        timeout: 20000,
        forceNew: true
      });

      this.socket.on(WS_EVENTS.CONNECT, () => {
        console.log('WebSocket connected');
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        resolve();
      });

      this.socket.on(WS_EVENTS.DISCONNECT, (reason) => {
        console.log('WebSocket disconnected:', reason);
        this.handleDisconnection();
      });

      this.socket.on('connect_error', (error) => {
        console.error('WebSocket connection error:', error);
        this.isConnecting = false;
        this.handleConnectionError();
        reject(error);
      });

      this.socket.on('error', (error) => {
        console.error('WebSocket error:', error);
      });

      // Auto-reconnect on connection loss
      this.socket.on('reconnect', (attemptNumber) => {
        console.log(`WebSocket reconnected after ${attemptNumber} attempts`);
        this.reconnectAttempts = 0;
      });

      this.socket.on('reconnect_error', (error) => {
        console.error('WebSocket reconnection error:', error);
        this.reconnectAttempts++;
        
        if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          console.error('Max reconnection attempts reached');
          this.disconnect();
        }
      });
    });
  }

  // Disconnect from WebSocket server
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.isConnecting = false;
    this.reconnectAttempts = 0;
  }

  // Check if connected
  isConnected(): boolean {
    return this.socket?.connected || false;
  }

  // Join interview room
  joinInterview(interviewId: string, userId: string, userRole: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.JOIN_INTERVIEW, {
      interviewId,
      userId,
      userRole
    });
  }

  // Leave interview room
  leaveInterview(interviewId: string, userId: string): void {
    if (!this.socket?.connected) {
      console.warn('WebSocket not connected, cannot leave interview');
      return;
    }

    this.socket.emit(WS_EVENTS.LEAVE_INTERVIEW, {
      interviewId,
      userId
    });
  }

  // Start interview
  startInterview(interviewId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.START_INTERVIEW, { interviewId });
  }

  // End interview
  endInterview(interviewId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.END_INTERVIEW, { interviewId });
  }

  // Change question
  changeQuestion(interviewId: string, questionId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.QUESTION_CHANGE, {
      interviewId,
      questionId
    });
  }

  // Toggle video
  toggleVideo(interviewId: string, userId: string, enabled: boolean): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.VIDEO_TOGGLE, {
      interviewId,
      userId,
      enabled
    });
  }

  // Toggle audio
  toggleAudio(interviewId: string, userId: string, enabled: boolean): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.AUDIO_TOGGLE, {
      interviewId,
      userId,
      enabled
    });
  }

  // Start screen share
  startScreenShare(interviewId: string, userId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.SCREEN_SHARE_START, {
      interviewId,
      userId
    });
  }

  // Stop screen share
  stopScreenShare(interviewId: string, userId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.SCREEN_SHARE_STOP, {
      interviewId,
      userId
    });
  }

  // Send monitoring data
  sendMonitoringData(data: any): void {
    if (!this.socket?.connected) {
      console.warn('WebSocket not connected, cannot send monitoring data');
      return;
    }

    this.socket.emit(WS_EVENTS.MONITORING_DATA, data);
  }

  // Send chat message
  sendMessage(interviewId: string, message: string, userId: string): void {
    if (!this.socket?.connected) {
      throw new Error('WebSocket not connected');
    }

    this.socket.emit(WS_EVENTS.MESSAGE_SENT, {
      interviewId,
      message,
      userId,
      timestamp: new Date()
    });
  }

  // Event listeners
  onInterviewJoined(callback: (data: any) => void): void {
    this.socket?.on('interview_joined', callback);
  }

  onInterviewLeft(callback: (data: any) => void): void {
    this.socket?.on('interview_left', callback);
  }

  onInterviewStarted(callback: (data: any) => void): void {
    this.socket?.on('interview_started', callback);
  }

  onInterviewEnded(callback: (data: any) => void): void {
    this.socket?.on('interview_ended', callback);
  }

  onQuestionChanged(callback: (data: any) => void): void {
    this.socket?.on('question_changed', callback);
  }

  onVideoToggled(callback: (data: any) => void): void {
    this.socket?.on('video_toggled', callback);
  }

  onAudioToggled(callback: (data: any) => void): void {
    this.socket?.on('audio_toggled', callback);
  }

  onScreenShareStarted(callback: (data: any) => void): void {
    this.socket?.on('screen_share_started', callback);
  }

  onScreenShareStopped(callback: (data: any) => void): void {
    this.socket?.on('screen_share_stopped', callback);
  }

  onMonitoringAlert(callback: (data: any) => void): void {
    this.socket?.on(WS_EVENTS.ALERT_CREATED, callback);
  }

  onCheatingDetected(callback: (data: any) => void): void {
    this.socket?.on(WS_EVENTS.CHEATING_DETECTED, callback);
  }

  onMessageReceived(callback: (data: any) => void): void {
    this.socket?.on(WS_EVENTS.MESSAGE_RECEIVED, callback);
  }

  onUserStatusChanged(callback: (data: any) => void): void {
    this.socket?.on('user_status_changed', callback);
  }

  // Remove event listeners
  off(event: string, callback?: (data: any) => void): void {
    if (callback) {
      this.socket?.off(event, callback);
    } else {
      this.socket?.off(event);
    }
  }

  // Remove all event listeners
  removeAllListeners(): void {
    this.socket?.removeAllListeners();
  }

  // Private methods
  private handleDisconnection(): void {
    console.log('Handling WebSocket disconnection...');
    
    // Try to reconnect if not manually disconnected
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        if (!this.socket?.connected) {
          this.reconnectAttempts++;
          console.log(`Attempting to reconnect... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          this.connect().catch(error => {
            console.error('Reconnection failed:', error);
          });
        }
      }, this.reconnectInterval);
    }
  }

  private handleConnectionError(): void {
    console.log('Handling WebSocket connection error...');
    this.reconnectAttempts++;
    
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      setTimeout(() => {
        if (!this.socket?.connected && !this.isConnecting) {
          console.log(`Retrying connection... (${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
          this.connect().catch(error => {
            console.error('Connection retry failed:', error);
          });
        }
      }, this.reconnectInterval);
    }
  }

  // Get connection status
  getConnectionStatus(): {
    connected: boolean;
    reconnectAttempts: number;
    maxReconnectAttempts: number;
  } {
    return {
      connected: this.isConnected(),
      reconnectAttempts: this.reconnectAttempts,
      maxReconnectAttempts: this.maxReconnectAttempts
    };
  }
}

// Export singleton instance
export const wsService = WebSocketService.getInstance();