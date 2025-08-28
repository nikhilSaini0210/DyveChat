import React, { useState, useEffect } from "react";

const FullPageLoader = () => {
 

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-black">
    <div className="flex flex-col items-center">
      {/* Logo with subtle shadow */}
      <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-lg">
        DYVE <span className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-lg relative -top-1">|</span> CHAT
      </h1>
      
      {/* Elegant loading bar */}
      <div className="mt-10 w-48 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 animate-gradient-x"></div>
      </div>
      
      {/* Optional loading text */}
      <p className="mt-4 text-gray-400 text-sm">Loading your chat experience</p>
    </div>
    
    {/* CSS for animation */}
    <style jsx>{`
      @keyframes gradient-x {
        0% {
          background-position: 0% 50%;
        }
        50% {
          background-position: 100% 50%;
        }
        100% {
          background-position: 0% 50%;
        }
      }
      .animate-gradient-x {
        background-size: 200% 100%;
        animation: gradient-x 2s ease infinite;
      }
    `}</style>
  </div>
  );
};

export default FullPageLoader;