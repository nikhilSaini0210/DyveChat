// ScreenShareDisplay.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
  EllipsisVertical,
} from "lucide-react";
import ProfileImg from "../../assets/images/png/profile.png"; // Adjust path as needed
import { VideoView } from "./ParticipantGrid"; // Assuming VideoView is also in ParticipantGrid's file, adjust path if moved

const ScreenShareDisplay = ({
  localScreenStream,
  isScreenSharing,
  isThreadsOpen,
}) => {
  const [isScreenExpanded, setIsScreenExpanded] = useState(false);
  const [zoom, setZoom] = useState(1);

  const handleExpand = () => setIsScreenExpanded(true);
  const handleCollapse = () => setIsScreenExpanded(false);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.1, 2)); // max 2x zoom
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.1, 0.5)); // min 0.5x zoom
  };

  if (!localScreenStream) {
    return null; // Don't render if there's no screen stream
  }

  return (
    <div
      className={`
        ${(!localScreenStream || !isThreadsOpen) && "max-md:!w-full"}
        ${isScreenExpanded && "!rounded-none"} 
        ${isThreadsOpen && isScreenSharing && "md:!w-[70%]"}
        px-4 md:pl-6 md:pr-0 md:w-[80%] h-full rounded-xl
      `}
    >
      {/* SCREEN SHARE VIDEO AND OVERLAY */}
      <div
        className={`relative w-full overflow-hidden rounded-xl h-[301px] md:h-full flex-shrink-0 bg-gray-900 border shadow-lg
          ${
            isScreenExpanded &&
            "!fixed !rounded-none top-0 left-0 h-screen w-full z-[80]"
          }
        `}
      >
        {/* Top Overlay Bar */}
        <div
          className={`relative w-full flex z-10 items-center justify-between ${
            isScreenExpanded ? "!rounded-none" : ""
          } border-b border-gray-800`}
        >
          <div
            className="flex bg-black p-3 backdrop-blur-xl rounded-tl-xl rounded-tr-xl absolute !z-[90] top-0 left-0 items-center justify-between w-full"
            style={{ zIndex: 90 }}
          >
            <div className="flex items-center gap-3">
              <img
                src={ProfileImg}
                alt="Your Profile Avatar"
                className="w-8 h-8 rounded-full object-cover ring-2 ring-indigo-500/50"
              />
              <span className="text-white text-base font-semibold tracking-wide">
                You
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleZoomIn}
                className="
                  p-2
                  bg-white/10 text-white
                  hover:bg-white/20 hover:text-indigo-400
                  rounded-md shadow-sm
                  transition-all duration-200 ease-in-out
                "
                title="Zoom In: Make the screen bigger"
              >
                <ZoomIn size={18} />
              </button>

              <button
                onClick={handleZoomOut}
                className="
                  p-2
                  bg-white/10 text-white
                  hover:bg-white/20 hover:text-indigo-400
                  rounded-md shadow-sm
                  transition-all duration-200 ease-in-out
                "
                title="Zoom Out: Make the screen smaller"
              >
                <ZoomOut size={18} />
              </button>

              <span className="w-px h-6 bg-gray-700 mx-1"></span>

              {!isScreenExpanded ? (
                <button
                  onClick={handleExpand}
                  className="
                    p-2
                    bg-white/10 text-white
                    hover:bg-white/20 hover:text-indigo-400
                    rounded-md shadow-sm
                    transition-all duration-200 ease-in-out
                  "
                  title="Expand: Go full screen"
                >
                  <Maximize2 size={18} />
                </button>
              ) : (
                <button
                  onClick={handleCollapse}
                  className="
                    p-2
                    bg-white/10 text-white
                    hover:bg-white/20 hover:text-indigo-400
                    rounded-md shadow-sm
                    transition-all duration-200 ease-in-out
                  "
                  title="Collapse: Exit full screen"
                >
                  <Minimize2 size={18} />
                </button>
              )}
            </div>
          </div>
        </div>
        <div
          className="w-full h-full flex items-center justify-center"
          style={{ transform: `scale(${zoom})`, transformOrigin: "center" }}
        >
          <VideoView stream={localScreenStream} isLocal={true} isMain={true} />
        </div>
        <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-gray-800 text-white bg-opacity-75 backdrop-blur-sm transition">
          Your Screen
        </div>
        <button className="absolute top-2 right-2 p-0.5 rounded-md bg-white shadow text-gray-900 hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none transition">
          <EllipsisVertical size={16} />
        </button>
      </div>
    </div>
  );
};

export default ScreenShareDisplay;
