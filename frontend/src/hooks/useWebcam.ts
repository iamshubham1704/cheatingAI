import { useRef, useState, useCallback, useEffect } from 'react';
import { MEDIA_CONSTRAINTS } from '@/utils/constants';

interface UseWebcamOptions {
  width?: number;
  height?: number;
  frameRate?: number;
  facingMode?: 'user' | 'environment';
  autoStart?: boolean;
}

interface WebcamState {
  stream: MediaStream | null;
  isActive: boolean;
  isLoading: boolean;
  error: string | null;
  devices: MediaDeviceInfo[];
  selectedDeviceId: string | null;
}

export const useWebcam = (options: UseWebcamOptions = {}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [state, setState] = useState<WebcamState>({
    stream: null,
    isActive: false,
    isLoading: false,
    error: null,
    devices: [],
    selectedDeviceId: null
  });

  // Get user media constraints
  const getConstraints = useCallback((deviceId?: string): MediaStreamConstraints => {
    return {
      video: {
        width: { ideal: options.width || MEDIA_CONSTRAINTS.video.width.ideal },
        height: { ideal: options.height || MEDIA_CONSTRAINTS.video.height.ideal },
        frameRate: { ideal: options.frameRate || MEDIA_CONSTRAINTS.video.frameRate.ideal },
        facingMode: options.facingMode || 'user',
        ...(deviceId && { deviceId: { exact: deviceId } })
      },
      audio: false // Webcam hook only handles video
    };
  }, [options]);

  // Get available video devices
  const getDevices = useCallback(async (): Promise<MediaDeviceInfo[]> => {
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      
      setState(prev => ({
        ...prev,
        devices: videoDevices
      }));
      
      return videoDevices;
    } catch (error) {
      console.error('Error getting devices:', error);
      setState(prev => ({
        ...prev,
        error: 'Failed to get camera devices'
      }));
      return [];
    }
  }, []);

  // Start webcam
  const startWebcam = useCallback(async (deviceId?: string): Promise<void> => {
    setState(prev => ({ ...prev, isLoading: true, error: null }));

    try {
      // Stop existing stream
      if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
      }

      const constraints = getConstraints(deviceId);
      const stream = await navigator.mediaDevices.getUserMedia(constraints);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }

      setState(prev => ({
        ...prev,
        stream,
        isActive: true,
        isLoading: false,
        selectedDeviceId: deviceId || null
      }));
    } catch (error: any) {
      console.error('Error starting webcam:', error);
      let errorMessage = 'Failed to start camera';
      
      if (error.name === 'NotAllowedError') {
        errorMessage = 'Camera access denied. Please allow camera permissions.';
      } else if (error.name === 'NotFoundError') {
        errorMessage = 'No camera found.';
      } else if (error.name === 'NotReadableError') {
        errorMessage = 'Camera is already in use by another application.';
      }

      setState(prev => ({
        ...prev,
        stream: null,
        isActive: false,
        isLoading: false,
        error: errorMessage
      }));
    }
  }, [state.stream, getConstraints]);

  // Stop webcam
  const stopWebcam = useCallback((): void => {
    if (state.stream) {
      state.stream.getTracks().forEach(track => track.stop());
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setState(prev => ({
      ...prev,
      stream: null,
      isActive: false,
      selectedDeviceId: null
    }));
  }, [state.stream]);

  // Switch camera device
  const switchDevice = useCallback(async (deviceId: string): Promise<void> => {
    if (state.isActive) {
      await startWebcam(deviceId);
    } else {
      setState(prev => ({
        ...prev,
        selectedDeviceId: deviceId
      }));
    }
  }, [state.isActive, startWebcam]);

  // Take screenshot
  const takeScreenshot = useCallback((): string | null => {
    if (!videoRef.current || !state.isActive) {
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
    
    return canvas.toDataURL('image/jpeg', 0.8);
  }, [state.isActive]);

  // Record video blob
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

  // Auto-start webcam if enabled
  useEffect(() => {
    if (options.autoStart) {
      startWebcam();
    }

    // Get devices on mount
    getDevices();

    // Cleanup on unmount
    return () => {
      if (state.stream) {
        state.stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [options.autoStart]); // eslint-disable-line react-hooks/exhaustive-deps

  // Handle device changes
  useEffect(() => {
    const handleDeviceChange = () => {
      getDevices();
    };

    navigator.mediaDevices.addEventListener('devicechange', handleDeviceChange);
    
    return () => {
      navigator.mediaDevices.removeEventListener('devicechange', handleDeviceChange);
    };
  }, [getDevices]);

  return {
    videoRef,
    stream: state.stream,
    isActive: state.isActive,
    isLoading: state.isLoading,
    error: state.error,
    devices: state.devices,
    selectedDeviceId: state.selectedDeviceId,
    startWebcam,
    stopWebcam,
    switchDevice,
    takeScreenshot,
    startRecording,
    getDevices
  };
};