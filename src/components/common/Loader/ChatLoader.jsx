import React from "react";
import "./ChatLoader.css"; // Add this for external styles

export const CallLoader = () => {
  return (
    <div className="flex items-center justify-center">
      <div className="spinner"></div>
    </div>
  );
};

const ChatLoader = () => {
  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="spinner"></div>
    </div>
  );
};

export default ChatLoader;
