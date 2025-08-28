import React from "react";
import {
  Mic,
  Video,
  ScreenShare,
  Smile,
  Users,
  Settings,
  LogOut,
  FileText,
  MessageSquareText,
  MicOff,
  VideoOff,
  Share2,
} from "lucide-react";

export default function HuddleControls({
  onClose,
  isExpanded,
  onScreenShareToggle,
  isScreenSharing,
  participantCount = 0,
  isMicOn,
  onMicToggle,
  isCameraOn,
  onCameraToggle,
  onThreadClick,
}) {
  // ICONS BOTH WHEN NEW WINDOW OPEN AND MAIN WINDOW
  const primaryControlIcons = [
    {
      Icon: isMicOn ? Mic : MicOff,
      onClick: onMicToggle,
      label: isMicOn ? "Turn Mic Off" : "Turn Mic On",
      colorClass: "text-gray-900 dark:text-gray-100",
      hoverColorClass: "hover:text-gray-700 dark:hover:text-dark-900",
      bgClass: "bg-white dark:bg-gray-800",
      hoverBgClass: "hover:bg-dark-700 dark:hover:bg-white",
      tooltipText: isMicOn ? "Turn Microphone Off" : "Turn Microphone On",
    },
    {
      Icon: isCameraOn ? Video : VideoOff,
      onClick: onCameraToggle,
      label: isCameraOn ? "Turn Video Off" : "Turn Video On",
      colorClass: "text-gray-900 dark:text-gray-100",
      hoverColorClass: "hover:text-gray-700 dark:hover:text-dark-900",
      bgClass: "bg-white dark:bg-gray-800",
      hoverBgClass: "hover:bg-dark-700 dark:hover:bg-white",
      tooltipText: isCameraOn ? "Turn Video Off" : "Turn Video On",
    },
    {
      Icon: isScreenSharing ? Share2 : ScreenShare,
      onClick: onScreenShareToggle,
      label: isScreenSharing ? "Stop Screen Share" : "Share Screen",
      colorClass: "text-gray-900 dark:text-gray-100",
      hoverColorClass: "hover:text-gray-700 dark:hover:text-dark-900",
      bgClass: "bg-white dark:bg-gray-800",
      hoverBgClass: "hover:bg-dark-700 dark:hover:bg-white",
      tooltipText: isScreenSharing ? "Stop Screen Sharing" : "Share Your Screen",
    },
  ];
  // ICONS WROK ON NEW WINDOW
  const expandedControlIcons = [
    { Icon: Smile, tooltipText: "Open Emoji Panel" },
    { Icon: Users, tooltipText: `View Participants (${participantCount})` },
    { Icon: Settings, tooltipText: "Open Settings" },
  ];

  return (
    <div
      className={`${
        !isExpanded && "!px-3 rounded-b-xl md:rounded-b-lg lg:rounded-b-xl "
      }
      flex items-center justify-between px-4 md:px-6 py-3 sm:py-4 bg-gray-50 border-t border-gray-200 shadow-lg font-sans
      dark:bg-[#191B1E] dark:border-gray-700 dark:shadow-none
      ${isExpanded && ""}
      `}
    >
      <div
        className={`flex gap-3 items-center ${
          isExpanded ? "justify-between sm:justify-start" : ""
        }`}
      >
        {primaryControlIcons.map((control, i) => (
          // ICONS WITH TOOLTIP
          <div key={i} className="relative group">
            <button
              onClick={control.onClick}
              className={`${!isExpanded && "!p-2"} p-1.5 sm:p-3 rounded-full ${
                control.bgClass
              } ${control.colorClass}
              ${control.hoverBgClass} ${
                control.hoverColorClass
              } shadow-[0px_0px_10px_#00000040] dark:shadow-none
              focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50
              transition duration-200 ease-in-out cursor-pointer`}
              aria-label={control.label}
              style={{ boxShadow: "0px 0px 10px #00000040" }}
            >
              <control.Icon className="size-4 sm:size-5" />
            </button>
            {/* TOOLTIP CONTENT */}
            <span
              className="absolute bottom-full -left-2 mb-2
              px-3 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg
              opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
              transition-opacity duration-200 ease-in-out whitespace-nowrap
              pointer-events-none !z-1 dark:bg-white dark:text-dark-900"
            >
              {control.tooltipText}
            </span>
          </div>
        ))}

        {isExpanded && (
          <>
            {expandedControlIcons.map((control, i) => (
              <div key={`expanded-${i}`} className="relative group">
                <button
                  className="p-1.5 sm:p-3 rounded-full bg-white text-gray-900
                  hover:bg-dark-700 hover:text-gray-700
                  dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-white dark:hover:text-dark-900
                  focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50
                  transition duration-200 ease-in-out cursor-pointer"
                  style={{ boxShadow: "0px 0px 10px #00000040" }}
                  aria-label={`Toggle ${control.Icon.displayName || "control"}`}
                >
                  <control.Icon className="size-4 sm:size-5" />
                </button>
                <span
                  className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 !z-1
                                px-3 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg
                                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
                                transition-opacity duration-200 ease-in-out whitespace-nowrap
                                pointer-events-none dark:bg-white dark:text-dark-900"
                >
                  {control.tooltipText}
                </span>
              </div>
            ))}
          </>
        )}
      </div>
      <div
        className={`flex gap-2 sm:gap-3 items-center ${
          isExpanded ? "justify-center sm:justify-end" : ""
        }`}
      >
        {isExpanded && (
          // THIS IS FOR TAKES NOTES
          <div className="relative group">
            <button
              className="px-2 sm:px-5 py-1 sm:py-2.5 rounded-full text-sm font-semibold
              bg-gray-800 text-white shadow-md
              hover:bg-gray-700 hover:text-black focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50
              transition duration-200 ease-in-out cursor-pointer flex items-center gap-2
              dark:bg-white dark:text-dark-900 dark:hover:bg- dark:hover:text-gray-100 dark:shadow-none"
            >
              <FileText size={18} />
              <span className="hidden sm:inline">Take Notes</span>{" "}
            </button>
            <span
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 !z-1
                                px-3 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg
                                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
                                transition-opacity duration-200 ease-in-out whitespace-nowrap
                                pointer-events-none dark:bg-white dark:text-dark-900"
            >
              Take Notes
            </span>
          </div>
        )}
        {/* Tooltip Wrapper */}
        <div className="relative group">
          <button
            onClick={onClose}
            className={`${
              !isExpanded && "!px-3 !py-1.5"
            } px-2 sm:px-5 py-1 sm:py-2.5 rounded-full text-sm font-semibold
            bg-gray-800 text-white shadow-md
            hover:bg-gray-700 hover:text-black focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50
            transition duration-200 ease-in-out cursor-pointer flex items-center gap-2
            dark:bg-white dark:text-dark-900 dark:hover:bg- dark:hover:text-gray-100 dark:shadow-none`}
          >
            <LogOut size={18} />
            <span className="hidden sm:inline">Leave</span>{" "}
          </button>
          {/* Tooltip Content */}
          <span
            className="absolute bottom-full right-0 !z-1 mb-2
                                px-3 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg
                                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
                                transition-opacity duration-200 ease-in-out whitespace-nowrap
                                pointer-events-none dark:bg-white dark:text-dark-900"
          >
            Leave Huddle
          </span>
        </div>
        {isExpanded && (
          <div className="relative group max-md:hidden">
            <button
              onClick={onThreadClick}
              className={`${
                !isExpanded && "!px-3 !py-1.5"
              } px-2 sm:px-5 py-1 sm:py-2.5 rounded-full text-sm font-semibold
            bg-white text-gray-900 shadow-md
            hover:bg-dark-700 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50
            transition duration-200 ease-in-out cursor-pointer flex items-center gap-2
            dark:bg-gray-800 dark:text-gray-100 dark:hover:bg-white dark:hover:text-dark-900 dark:shadow-none`}
            >
              <MessageSquareText size={18} />
            </button>
            {/* Tooltip Content */}
            <span
              className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 !z-1
                                px-3 py-1 bg-gray-800 text-white text-xs rounded-md shadow-lg
                                opacity-0 group-hover:opacity-100 group-focus-within:opacity-100
                                transition-opacity duration-200 ease-in-out whitespace-nowrap
                                pointer-events-none dark:bg-white dark:text-dark-900"
            >
              Threads
            </span>
          </div>
        )}
      </div>
    </div>
  );
}