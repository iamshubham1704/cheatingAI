import { useRef, useState, useCallback, useEffect } from 'react';

interface ScreenShareState {
  stream: MediaStream | null;
  isSharing: boolean;
  isLoading: boolean;
  error: string | null;
}

export const useScreenShare = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<ScreenShareState>({
    stream: null,
    isSharing: false,
    isLoading: false,
    error: null
  });

  // Start screen sharing
  const startScreenShare = useCallback(async (): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Check if screen sharing is supported
      if (!navigator.mediaDevices.getDisplayMedia) {
        throw new Error('Screen sharing is not supported in this browser');
      }

      // Stop existing stream
      if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          sampleRate: 44100
        }
      });

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      // Listen for when user stops sharing via browser UI
      const videoTrack = stream.getVideoTracks()[0];
      videoTrack.addEventListener('ended', () => {
        stopScreenShare();
      });

      setState(prev => ({
        ...prev,
        stream,
        isSharing: true,
        isLoading: false
      }));
    } catch (error: any) {
      console.error('Error starting screen share:', error);
      let errorMessage = 'Failed to start screen sharing';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Screen sharing access denied. Please allow screen sharing permissions.';
      } else if (error.name === 'NotSupportedError') {
        errorMessage = 'Screen sharing is not supported in this browser.';
      }

      setState(prev => ({
        ...prev,
        stream: null,
        isSharing: false,
        isLoading: false,
        error: errorMessage
      }));
    }
  }, [state.stream]);

  // Stop screen sharing
  const stopScreenShare = useCallback((): void => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setState(prev => ({
      ...prev,
      stream: null,
      isSharing: false
    }));
  }, [state.stream]);

  // Take screenshot of shared screen
  const takeScreenshot = useCallback((): string | null => {
    if (!videoRef.current || !state.isSharing) {
      return null;
    }

    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    
    if (!context) {
      return null;
    }

    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    
    return canvas.toDataURL('image/png');
  }, [state.isSharing]);

  // Record screen sharing
  const startRecording = useCallback((): {
    stop: () => Promise<Blob>;
    isRecording: boolean;
  } | null => {
    if (!state.stream) {
      return null;
    }

    const mediaRecorder = new MediaRecorder(state.stream, {
      mimeType: 'video/webm;codecs=vp9'
    });
    
    const chunks: Blob[] = [];
    let isRecording = true;

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        chunks.push(event.data);
      }
    };

    mediaRecorder.start(1000); // Collect data every second

    return {
      stop: () => new Promise<Blob>((resolve) => {
        mediaRecorder.onstop = () => {
          isRecording = false;
          const blob = new Blob(chunks, { type: 'video/webm' });
          resolve(blob);
        };
        mediaRecorder.stop();
      }),
      isRecording
    };
  }, [state.stream]);

  // Get screen sharing capabilities
  const getCapabilities = useCallback((): {
    supported: boolean;
    canCaptureAudio: boolean;
  } => {
    const supported = !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia);
    
    return {
      supported,
      canCaptureAudio: supported
    };
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    videoRef,
    stream: state.stream,
    isSharing: state.isSharing,
    isLoading: state.isLoading,
    error: state.error,
    startScreenShare,
    stopScreenShare,
    takeScreenshot,
    startRecording,
    getCapabilities
  };
};