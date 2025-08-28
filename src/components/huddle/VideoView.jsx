// VideoView.jsx
import React, { useRef, useEffect } from "react";

// HANDLE THE VIDEO VIEW
export const VideoView = ({ stream, isLocal = false, isMain = false }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={isLocal}
      className={`absolute inset-0 w-full h-full object-cover ${
        isMain ? "object-center" : "object-top"
      }`}
    />
  );
};

export default VideoView;