'use client';

import React from 'react';

interface VideoMonitorProps {
  stream: MediaStream | null;
  isLocal?: boolean;
  userName: string;
  hasVideo: boolean;
  hasAudio: boolean;
  isScreenSharing?: boolean;
}

export const VideoMonitor: React.FC<VideoMonitorProps> = ({
  stream,
  isLocal = false,
  userName,
  hasVideo,
  hasAudio,
  isScreenSharing = false
}) => {
  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden h-64">
      {/* Video Element */}
      {hasVideo && stream ? (
        <video
          autoPlay
          muted={isLocal}
          playsInline
          className="w-full h-full object-cover"
          ref={(video) => {
            if (video && stream) {
              video.srcObject = stream;
            }
          }}
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-gray-800">
          <div className="text-center">
            <div className="w-16 h-16 bg-gray-600 rounded-full flex items-center justify-center mx-auto mb-2">
              <span className="text-2xl font-semibold text-white">
                {userName.charAt(0).toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-gray-400">Video disabled</p>
          </div>
        </div>
      )}

      {/* User Info Overlay */}
      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <span className="text-white text-sm font-medium">{userName}</span>
            {isLocal && <span className="text-xs text-gray-300">(You)</span>}
          </div>
          
          <div className="flex items-center space-x-2">
            {/* Audio Status */}
            <div className={`p-1 rounded-full ${hasAudio ? 'bg-green-600' : 'bg-red-600'}`}>
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                {hasAudio ? (
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                ) : (
                  <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM15.657 6.343a1 1 0 011.414 0 8.969 8.969 0 010 12.687 1 1 0 11-1.414-1.414 6.97 6.97 0 000-9.859 1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0 4.978 4.978 0 010 7.071 1 1 0 11-1.415-1.414 2.987 2.987 0 000-4.243 1 1 0 010-1.414z" clipRule="evenodd" />
                )}
              </svg>
            </div>

            {/* Screen Sharing Indicator */}
            {isScreenSharing && (
              <div className="p-1 rounded-full bg-blue-600">
                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v8a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm2 2v4h10V6H5z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};