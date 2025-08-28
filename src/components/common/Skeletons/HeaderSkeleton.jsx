import React from "react";

const HeaderSkeleton = () => {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-black overflow-hidden">
    {/* Base border */}
    <div className="absolute inset-0 border border-purple-500/20"></div>
    
    {/* Animated border highlights that travel around the edges */}
    <div className="absolute top-0 left-0 right-0 h-[2px] overflow-hidden">
      <div className="h-full w-[100px] bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-border-flow-x"></div>
    </div>
    
    <div className="absolute top-0 bottom-0 right-0 w-[2px] overflow-hidden">
      <div className="w-full h-[100px] bg-gradient-to-b from-transparent via-purple-500 to-transparent animate-border-flow-y"></div>
    </div>
    
    <div className="absolute bottom-0 left-0 right-0 h-[2px] overflow-hidden">
      <div className="h-full w-[100px] bg-gradient-to-r from-transparent via-purple-500 to-transparent animate-border-flow-x-reverse"></div>
    </div>
    
    <div className="absolute top-0 bottom-0 left-0 w-[2px] overflow-hidden">
      <div className="w-full h-[100px] bg-gradient-to-b from-transparent via-purple-500 to-transparent animate-border-flow-y-reverse"></div>
    </div>
    
    {/* Static corner accents */}
    <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-purple-500/60"></div>
    <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-purple-500/60"></div>
    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-purple-500/60"></div>
    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-purple-500/60"></div>
    
    {/* Content container */}
    <div className="flex flex-col items-center z-10">
      {/* Logo with subtle shadow */}
      <h1 className="text-5xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 drop-shadow-lg">
        DYVE | CHAT
      </h1>
      
      {/* Elegant loading bar */}
      <div className="mt-10 w-48 h-1 bg-gray-800 rounded-full overflow-hidden">
        <div className="h-full w-full bg-gradient-to-r from-purple-500 via-pink-500 to-purple-500 animate-gradient-x"></div>
      </div>
      
      {/* Optional loading text */}
      <p className="mt-4 text-gray-400 text-sm">Loading your chat experience</p>
    </div>
    
    {/* CSS for animations */}
    <style jsx>{`
      @keyframes gradient-x {
        0% { background-position: 0% 50%; }
        50% { background-position: 100% 50%; }
        100% { background-position: 0% 50%; }
      }
      .animate-gradient-x {
        background-size: 200% 100%;
        animation: gradient-x 2s ease infinite;
      }
      
      @keyframes border-flow-x {
        0% { transform: translateX(-100%); }
        100% { transform: translateX(calc(100vw + 100px)); }
      }
      .animate-border-flow-x {
        animation: border-flow-x 6s linear infinite;
      }
      
      @keyframes border-flow-x-reverse {
        0% { transform: translateX(calc(100vw + 100px)); }
        100% { transform: translateX(-100%); }
      }
      .animate-border-flow-x-reverse {
        animation: border-flow-x-reverse 6s linear infinite;
      }
      
      @keyframes border-flow-y {
        0% { transform: translateY(-100%); }
        100% { transform: translateY(calc(100vh + 100px)); }
      }
      .animate-border-flow-y {
        animation: border-flow-y 6s linear infinite;
      }
      
      @keyframes border-flow-y-reverse {
        0% { transform: translateY(calc(100vh + 100px)); }
        100% { transform: translateY(-100%); }
      }
      .animate-border-flow-y-reverse {
        animation: border-flow-y-reverse 6s linear infinite;
      }
    `}</style>
  </div>
  );
};

export default HeaderSkeleton;