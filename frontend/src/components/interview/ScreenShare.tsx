'use client';

import React from 'react';
import { useScreenShare } from '@/hooks/useScreenShare';
import { Button } from '@/components/common/Button';

interface ScreenShareProps {
  onStartShare?: () => void;
  onStopShare?: () => void;
  className?: string;
}

export const ScreenShare: React.FC<ScreenShareProps> = ({
  onStartShare,
  onStopShare,
  className = ''
}) => {
  const {
    videoRef,
    stream,
    isSharing,
    isLoading,
    error,
    startScreenShare,
    stopScreenShare,
    getCapabilities
  } = useScreenShare();

  const capabilities = getCapabilities();

  const handleToggleShare = async () => {
    try {
      if (isSharing) {
        stopScreenShare();
        onStopShare?.();
      } else {
        await startScreenShare();
        onStartShare?.();
      }
    } catch (error) {
      console.error('Screen share toggle error:', error);
    }
  };

  if (!capabilities.supported) {
    return (
      <div className={`bg-gray-800 rounded-lg p-6 text-center ${className}`}>
        <div className="text-gray-400 mb-4">
          <svg className="w-12 h-12 mx-auto mb-3" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M13.477 14.89A6 6 0 015.11 6.524l8.367 8.368zm1.414-1.414L6.524 5.11a6 6 0 018.367 8.367zM18 10a8 8 0 11-16 0 8 8 0 0116 0z" clipRule="evenodd" />
          </svg>
          <p className="text-sm">Screen sharing is not supported in this browser</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`bg-gray-800 rounded-lg overflow-hidden ${className}`}>
      {/* Screen Share Video */}
      <div className="relative bg-gray-900 h-64">
        {isSharing && stream ? (
          <video
            ref={videoRef}
            autoPlay
            muted
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-center text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 2v4h10V6H5z" clipRule="evenodd" />
              </svg>
              <p className="text-sm">
                {error ? 'Screen sharing failed' : 'No screen being shared'}
              </p>
              {error && (
                <p className="text-xs text-red-400 mt-1">{error}</p>
              )}
            </div>
          </div>
        )}

        {/* Controls Overlay */}
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <Button
            onClick={handleToggleShare}
            loading={isLoading}
            disabled={isLoading}
            variant={isSharing ? 'destructive' : 'default'}
            className="shadow-lg"
          >
            {isLoading ? (
              'Processing...'
            ) : isSharing ? (
              <>
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8 7a1 1 0 012 0v4a1 1 0 11-2 0V7zM12 7a1 1 0 012 0v4a1 1 0 11-2 0V7z" clipRule="evenodd" />
                </svg>
                Stop Sharing
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 2v4h10V6H5z" clipRule="evenodd" />
                </svg>
                Share Screen
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Screen Share Info */}
      {isSharing && (
        <div className="p-4 bg-gray-700 border-t border-gray-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center text-sm text-gray-300">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2" />
              <span>Screen sharing active</span>
            </div>
            
            <div className="text-xs text-gray-400">
              Click "Stop Sharing" or use browser controls to stop
            </div>
          </div>
        </div>
      )}
    </div>
  );
};