import React, { useState, useRef, useEffect } from "react";
import {
  FaFileAlt,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFileImage,
  FaFileVideo,
  FaFileAudio,
} from "react-icons/fa";
import {
  Download,
  ExternalLink,
  Trash2,
  Edit,
  X,
  MessageSquare,
  Calendar,
  Mail,
  Phone,
  MessageCircleReply,
  MessageCircleMore,
  Smile,
  Play,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { useNavigate } from "react-router-dom";
import ProfileImg from "../../assets/images/png/profile.png";
import MessageEditBox from "./MessageEditBox";
import Picker from "emoji-picker-react";
import { useDispatch } from "react-redux";
import { fetchThreadMessages } from "../../store/thread/action";
import ReactionBox from "./ReactionBox";

/**
 * EmojiReactionPicker component for selecting emoji reactions
 */
const EmojiReactionPicker = ({ onEmojiSelect, onClose, position = "top" }) => {
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [onClose]);

  const handleEmojiClick = (emojiData) => {
    onEmojiSelect(emojiData.emoji);
    onClose();
  };

  return (
    <div
      ref={pickerRef}
      className={`absolute z-[999] ${
        position === "top" ? "bottom-0 mb-0" : "top-full mt-2"
      } right-full`}
    >
      <Picker
        onReactionClick={handleEmojiClick}
        reactionsDefaultOpen={true}
        width={300}
        height={400}
      />
    </div>
  );
};

/**
 * MessageReactions component for displaying existing reactions (no add button)
 */
const MessageReactions = ({
  reactions = [],
  onAddReaction,
  onRemoveReaction,
  currentUserId,
  messageId,
  onReactionUpdate,
}) => {
  const [hoveredReaction, setHoveredReaction] = useState(null);
  const groupedByEmoji = reactions.reduce((acc, reaction) => {
    const { emoji } = reaction;
    if (!acc[emoji]) {
      acc[emoji] = [];
    }
    acc[emoji].push(reaction);
    return acc;
  }, {});

  const uniqueEmojis = [...new Set(reactions.map((r) => r.emoji))];

  const handleReactionClick = (emoji, reactionsForEmoji) => {
    const existingReaction = reactionsForEmoji.find((r) => r.emoji === emoji);
    const userReacted = existingReaction?.userId === currentUserId;

    if (onReactionUpdate) {
      onReactionUpdate(() => {
        if (userReacted) {
          onRemoveReaction(messageId, emoji);
        } else {
          onAddReaction(messageId, emoji);
        }
      });
    } else {
      // Fallback if no reaction update handler
      if (userReacted) {
        onRemoveReaction(messageId, emoji);
      } else {
        onAddReaction(messageId, emoji);
      }
    }
  };

  const getReactionCount = (count) => {
    if (count === null || count === undefined || Number.isNaN(count)) {
      return 0;
    }
    return typeof count === "number" ? count : parseInt(count, 10) || 0;
  };

  // Only render if there are reactions
  if (!reactions || reactions.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center gap-1 mt-2 flex-wrap">
      {uniqueEmojis.map((emoji, i) => {
        const reactionsForEmoji = groupedByEmoji[emoji];
        const userReacted = reactionsForEmoji.some(
          (r) => r.userId === currentUserId
        );

        return (
          <div
            key={`reaction-wrapper-${i}`}
            className="relative inline-block"
            onMouseEnter={() => setHoveredReaction(emoji)}
            onMouseLeave={() => setHoveredReaction(null)}
          >
            <button
              key={`reaction-${i}`}
              onClick={() => handleReactionClick(emoji, reactionsForEmoji)}
              className={`h-6 min-w-9 rounded-full flex justify-center items-center gap-1 text-xs cursor-pointer px-2 transition-colors ${
                userReacted
                  ? "bg-blue-900 dark:bg-blue-900 text-blue-600 dark:text-blue-300 border border-blue-300 dark:border-blue-600"
                  : "bg-blue-900 dark:bg-blue-900 text-blue-600 dark:text-blue-300 border border-blue-300 dark:border-blue-600"
              }`}
            >
              <span>{emoji}</span>
              <span className="font-medium">
                {getReactionCount(reactionsForEmoji.length)}
              </span>
            </button>
            {hoveredReaction === emoji && (
              <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 z-50">
                <ReactionBox reactions={reactionsForEmoji} emoji={hoveredReaction} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

/**
 * ProfileHoverCard component to display user information on hover
 */
const ProfileHoverCard = ({
  user,
  position = "top",
  onMouseEnter,
  onMouseLeave,
  onMessageUser,
}) => {
  return (
    <div
      className={`absolute z-30 hidden sm:block ${
        position === "top"
          ? "left-5 -top-3 transform -translate-y-full"
          : "left-5 top-full mt-3"
      } transition-opacity duration-200 profile-hover-card`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="bg-white dark:bg-[#1A1D21] shadow-lg rounded-md border border-gray-200 dark:border-gray-700 w-72 overflow-hidden">
        {/* Header with user info */}
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-start">
            <img
              src={user?.avatar || ProfileImg}
              alt={`${user?.name}'s avatar`}
              className="w-12 h-12 rounded-md object-cover mr-3 cursor-pointer"
              onClick={() => onMessageUser(user)}
            />
            <div>
              <h4
                className="font-bold text-gray-900 dark:text-white cursor-pointer hover:underline"
                onClick={() => onMessageUser(user)}
              >
                {user?.name}
              </h4>
              <div className="flex items-center mt-1">
                <span
                  className={`w-2 h-2 rounded-full mr-1.5 ${
                    user?.isActive ? "bg-green-500" : "bg-gray-400"
                  }`}
                ></span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {user?.isActive ? "Active" : "Away"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* User details */}
        <div className="p-4">
          {user?.bio && (
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
              {user?.bio}
            </p>
          )}

          <div className="space-y-2">
            {user?.email && (
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                <Mail size={14} className="mr-2" />
                <span>{user?.email}</span>
              </div>
            )}

            {user?.phone && (
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                <Phone size={14} className="mr-2" />
                <span>{user?.phone}</span>
              </div>
            )}

            {user?.joinedDate && (
              <div className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                <Calendar size={14} className="mr-2" />
                <span>
                  Joined {new Date(user?.joinedDate).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Footer with action buttons */}
        <div className="p-3 bg-gray-50 dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
          <div className="flex justify-between">
            <button
              className="text-xs font-medium text-purple-600 dark:text-purple-400 hover:underline flex items-center"
              onClick={() => onMessageUser(user)}
            >
              <MessageSquare size={12} className="mr-1" />
              Message
            </button>
          </div>
        </div>
      </div>

      {/* Arrow pointing to the avatar - position depends on the card position */}
      {position === "top" ? (
        <div className="absolute left-5 top-full -mt-1.5 w-3 h-3 bg-white dark:bg-gray-800  border-r border-b border-gray-200 dark:border-gray-700 transform rotate-45"></div>
      ) : (
        <div className="absolute left-5 -top-1.5 w-3 h-3 bg-white  dark:bg-[#1A1D21] border-l border-t border-gray-200 dark:border-gray-700 transform rotate-45"></div>
      )}
    </div>
  );
};

/**
 * Mobile message action popup that appears on long press
 */
const MobileMessageActions = ({
  onEdit,
  onDelete,
  onReaction,
  onClose,
  isOwnMessage,
}) => {
  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#1A1D21] rounded-lg w-64 overflow-hidden shadow-lg"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-base font-medium text-gray-900 dark:text-white">
            Message Actions
          </h3>
        </div>
        <div className="p-1">
          <button
            onClick={onReaction}
            className="w-full text-left py-3 px-4 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
          >
            <Smile size={18} className="text-yellow-500" />
            <span className="text-gray-700 dark:text-gray-200">
              Add Reaction
            </span>
          </button>
          {isOwnMessage && (
            <>
              <button
                onClick={onEdit}
                className="w-full text-left py-3 px-4 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <Edit size={18} className="text-blue-500" />
                <span className="text-gray-700 dark:text-gray-200">
                  Edit Message
                </span>
              </button>
              <button
                onClick={onDelete}
                className="w-full text-left py-3 px-4 flex items-center space-x-3 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
              >
                <Trash2 size={18} className="text-red-500" />
                <span className="text-gray-700 dark:text-gray-200">
                  Delete Message
                </span>
              </button>
            </>
          )}
        </div>
        <div className="p-2 border-t border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="w-full py-2 text-center text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

/**
 * MessageDisplay component for consistently rendering chat messages
 * with enhanced support for bold and italic formatting and no-scroll reactions
 */
const MessageDisplay = ({
  message,
  setShowProfileModal,
  userAvatar = null, // Default avatar image
  onAddReaction,
  onRemoveReaction, // New prop for removing reactions
  showProfileHover = true,
  currentUser = null, // Current user object to determine if message is from current user
  onDeleteMessage, // Callback for deleting a message
  onEditMessage, // Callback for editing a message
  isFirstInGroup = true, // Whether this is the first message in a group from the same sender
  onNavigateToDM = null, // Optional callback for navigating to DM with the message sender
  threadsMessage,
  setThreadsMessage,
  setSelectedThreadsMsg,
}) => {
  // Navigation hook
  const navigate = useNavigate();
  // Refs and state for hover card
  const avatarRef = useRef(null);
  const cardRef = useRef(null);
  const messageRef = useRef(null);
  const [hoverPosition, setHoverPosition] = useState("top");
  const [isHovering, setIsHovering] = useState(false);
  const showTimeoutRef = useRef(null);
  const hideTimeoutRef = useRef(null);

  // State for edit mode
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState(message?.text || "");

  // State for edit attachments
  const [editAttachments, setEditAttachments] = useState(
    message?.attachments || []
  );

  // State for delete confirmation modal
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // State for mobile long press actions
  const [showMobileActions, setShowMobileActions] = useState(false);
  const longPressTimeoutRef = useRef(null);
  const longPressDuration = 500; // ms for long press to trigger

  // State for emoji picker in toolbar
  const [showToolbarEmojiPicker, setShowToolbarEmojiPicker] = useState(false);

  // Scroll position management for reactions
  const [isReactionUpdate, setIsReactionUpdate] = useState(false);

  // Use senderDisplay avatar if no userAvatar provided
  const avatar = message?.senderDisplay?.avatar || userAvatar;

  // Check if this is the current user's message
  const isOwnMessage =
    currentUser && message.senderId && currentUser._id === message.senderId;

  // Helper function to format time in MM:SS format
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Format file size for display
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
    else return (bytes / 1048576).toFixed(1) + " MB";
  };

  // Helper function to determine file icon based on file type
  const getFileIcon = (fileType, fileExtension) => {
    if (!fileType && !fileExtension) return <FaFileAlt size={28} />;

    const type = fileType || fileExtension;

    if (type.includes("pdf"))
      return <FaFilePdf size={28} className="text-red-500" />;
    if (type.includes("word") || type.includes("doc"))
      return <FaFileWord size={28} className="text-blue-500" />;
    if (
      type.includes("excel") ||
      type.includes("sheet") ||
      type.includes("xls")
    )
      return <FaFileExcel size={28} className="text-green-500" />;
    if (type.includes("image"))
      return <FaFileImage size={28} className="text-purple-500" />;
    if (type.includes("video"))
      return <FaFileVideo size={28} className="text-orange-500" />;
    if (type.includes("audio"))
      return <FaFileAudio size={28} className="text-yellow-500" />;

    return <FaFileAlt size={28} className="text-gray-500" />;
  };

  // Helper function to render a single attachment
  const renderSingleAttachment = (attachment, index) => {
    // Handle recorded audio files
    if (attachment.type === "audio" && attachment.isRecorded) {
      return (
        <div className="flex items-start gap-3 bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 rounded-lg p-3 max-w-[352px] border border-red-200 dark:border-red-800">
          <div className="flex items-center justify-center w-10 h-10 bg-red-100 dark:bg-red-800 rounded-full">
            <FaFileAudio className="text-red-600 dark:text-red-300" size={20} />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <p className="text-sm font-medium w-[200px] text-ellipsis text-nowrap overflow-hidden text-red-800 dark:text-red-200">
                {attachment.filename}
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs text-red-600 dark:text-red-300">
              {attachment.duration && (
                <span>⏱️ {formatTime(Math.floor(attachment.duration))}</span>
              )}
            </div>
            {/* Audio player for recorded audio */}
            {attachment.url && (
              <div className="mt-2">
                <audio
                  controls
                  className="w-full h-8"
                  style={{ maxWidth: "300px" }}
                  preload="metadata"
                  onError={(e) => {
                    console.error("Audio playback error:", e);
                    // Fallback: try to recreate the blob URL if it fails
                    if (attachment.blob) {
                      e.target.src = URL.createObjectURL(attachment.blob);
                    }
                  }}
                >
                  <source src={attachment.url} type="audio/webm" />
                  <source src={attachment.url} type="audio/mp4" />
                  <source src={attachment.url} type="audio/ogg" />
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
          </div>
          <button
            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-100 dark:hover:bg-red-800"
            onClick={() => {
              // Create download link for recorded audio
              const link = document.createElement("a");
              link.href = attachment.url;
              link.download = attachment.filename;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
            }}
            title="Download recording"
          >
            <Download size={18} />
          </button>
        </div>
      );
    }

    // Handle recorded video files
    if (attachment.type === "video" && attachment.isRecorded) {
      return (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-lg p-3 max-w-[400px] border border-blue-200 dark:border-blue-800">
          <div className="flex items-center gap-2 mb-2">
            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 dark:bg-blue-800 rounded-full">
              <FaFileVideo
                className="text-blue-600 dark:text-blue-300"
                size={16}
              />
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium w-[200px] text-ellipsis text-nowrap overflow-hidden text-red-800 dark:text-red-200">
                {attachment.filename}
              </p>
              <div className="flex items-center gap-3 text-xs text-blue-600 dark:text-blue-300"></div>
            </div>
            <button
              className="text-blue-500 hover:text-blue-700 p-1 rounded hover:bg-blue-100 dark:hover:bg-blue-800"
              onClick={() => {
                // Create download link for recorded video
                const link = document.createElement("a");
                link.href = attachment.url;
                link.download = attachment.filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
              }}
              title="Download recording"
            >
              <Download size={18} />
            </button>
          </div>

          {/* Video player for recorded video */}
          {attachment.url && (
            <div className="mt-2">
              <video
                controls
                className="w-full rounded-lg bg-black"
                style={{ maxWidth: "352px", maxHeight: "200px" }}
                preload="metadata"
                onError={(e) => {
                  console.error("Video playback error:", e);
                  // Fallback: try to recreate the blob URL if it fails
                  if (attachment.blob) {
                    e.target.src = URL.createObjectURL(attachment.blob);
                  }
                }}
                poster="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzUyIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiBmaWxsPSIjMDAwIi8+PHRleHQgeD0iNTAlIiB5PSI1MCUiIGZvbnQtZmFtaWx5PSJBcmlhbCwgc2Fucy1zZXJpZiIgZm9udC1zaXplPSIxOCIgZmlsbD0iI2ZmZiIgdGV4dC1hbmNob3I9Im1pZGRsZSIgZHk9Ii4zZW0iPvCfk7kgUmVjb3JkZWQgVmlkZW88L3RleHQ+PC9zdmc+"
              >
                <source src={attachment.url} type="video/webm" />
                <source src={attachment.url} type="video/mp4" />
                <source src={attachment.url} type="video/ogg" />
                Your browser does not support the video element.
              </video>
            </div>
          )}
        </div>
      );
    }

    // Handle regular image files
    if (attachment.type === "image") {
      return (
        <div>
          <p className="text-xs leading-[100%] text-dark-700 dark:text-[#898989] my-1">
            {attachment.filename}
          </p>
          <img
            className="md:max-w-[352px] rounded-lg object-cover object-center mt-2 h-[183px] cursor-pointer hover:opacity-90 transition-opacity"
            src={attachment.url}
            alt={attachment.filename}
            onClick={() => {
              // Open image in new tab
              window.open(attachment.url, "_blank");
            }}
          />
        </div>
      );
    }

    // Handle regular audio files
    if (attachment.type === "audio" && !attachment.isRecorded) {
      return (
        <div className="flex items-start gap-3 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 max-w-[352px]">
          <FaFileAudio
            className="text-yellow-600 dark:text-yellow-400 mt-1"
            size={24}
          />
          <div className="flex-1">
            <p className="text-sm font-medium text-dark-800 dark:text-white">
              {attachment.filename}
            </p>
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
              <span>{formatFileSize(attachment.size)}</span>
              {attachment.duration && (
                <span>• {formatTime(Math.floor(attachment.duration))}</span>
              )}
            </div>
            {/* Audio player for uploaded audio */}
            <audio controls className="mt-2 w-full h-8" preload="metadata">
              <source src={attachment.url} />
              Your browser does not support the audio element.
            </audio>
          </div>
        
        </div>
      );
    }

    // Handle regular video files
    if (attachment.type === "video" && !attachment.isRecorded) {
      return (
        <div className="max-w-[352px]">
          <p className="text-xs leading-[100%] w-[100px] text-nowrap text-dark-700 dark:text-[#898989] my-1">
            {attachment.filename}
          </p>
          <video
            controls
            className="w-full rounded-lg mt-2"
            preload="metadata"
            style={{ maxHeight: "200px" }}
          >
            <source src={attachment.url} />
            Your browser does not support the video element.
          </video>
          <div className="flex items-center justify-between mt-1">
            <div className="text-xs text-gray-500 dark:text-gray-400">
              <span>{formatFileSize(attachment.size)}</span>
              {attachment.duration && (
                <span> • {formatTime(Math.floor(attachment.duration))}</span>
              )}
              {attachment.width && attachment.height && (
                <span>
                  {" "}
                  • {attachment.width}x{attachment.height}
                </span>
              )}
            </div>
          
          </div>
        </div>
      );
    }

    // Handle other file types (documents, etc.)
    return (
      <div className="flex items-start gap-3 bg-gray-100 dark:bg-gray-800 rounded p-3 max-w-[352px]">
        {getFileIcon(attachment.type, attachment.filename?.split(".").pop())}
        <div className="flex-1">
          <p className="text-sm font-medium text-dark-800 dark:text-white">
            {attachment.filename}
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {formatFileSize(attachment.size)}
          </p>
        </div>
        <button className="text-blue-500 hover:text-blue-700">
          <Download size={18} />
        </button>
      </div>
    );
  };

  // Scroll position preservation utility
  const preserveScrollPosition = () => {
    // Try to find the scroll container with multiple selectors
    const container =
      document.querySelector('[ref="chatContainerRef"]') ||
      document.querySelector(".scrollbar") ||
      document.querySelector("[data-scroll-container]") ||
      document.querySelector('[class*="scroll"]') ||
      document.querySelector('[class*="overflow-y-auto"]') ||
      document.querySelector('[class*="overflow-y-scroll"]') ||
      document.documentElement;

    if (container) {
      const scrollTop = container.scrollTop;
      const scrollLeft = container.scrollLeft;
      const scrollHeight = container.scrollHeight;
      const clientHeight = container.clientHeight;

      // Store current scroll position
      return () => {
        requestAnimationFrame(() => {
          // Only restore if we're not at the bottom (to allow new messages to scroll)
          const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50;
          if (!isAtBottom && container.scrollTop !== scrollTop) {
            container.scrollTop = scrollTop;
          }
          if (container.scrollLeft !== scrollLeft) {
            container.scrollLeft = scrollLeft;
          }
        });
      };
    }
    return () => {};
  };

  // Prevent scroll during reaction updates
  const handleReactionUpdate = (callback) => {
    setIsReactionUpdate(true);
    const restoreScroll = preserveScrollPosition();

    // Execute the callback
    callback();

    // Restore scroll position after a brief delay
    setTimeout(() => {
      restoreScroll();
      setIsReactionUpdate(false);
    }, 0);
  };

  // Effect to prevent scrolling during reaction updates
  useEffect(() => {
    if (isReactionUpdate) {
      // Temporarily disable smooth scrolling
      const containers = document.querySelectorAll(
        '[class*="scroll"], .scrollbar'
      );
      containers.forEach((container) => {
        container.style.scrollBehavior = "auto";
        container.style.overflowAnchor = "none";
      });

      // Re-enable smooth scrolling after update
      const timer = setTimeout(() => {
        containers.forEach((container) => {
          container.style.scrollBehavior = "";
          container.style.overflowAnchor = "";
        });
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [isReactionUpdate]);

  // Touch event handlers for long press detection
  const handleTouchStart = (e) => {
    // Handle touch start for any message (not just own messages)
    if (longPressTimeoutRef.current) clearTimeout(longPressTimeoutRef.current);

    longPressTimeoutRef.current = setTimeout(() => {
      setShowMobileActions(true);
      // Add haptic feedback if available
      if (window.navigator && window.navigator.vibrate) {
        window.navigator.vibrate(50);
      }
    }, longPressDuration);
  };

  const handleTouchEnd = () => {
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
  };

  const handleTouchMove = () => {
    // Cancel long press if user moves finger
    if (longPressTimeoutRef.current) {
      clearTimeout(longPressTimeoutRef.current);
      longPressTimeoutRef.current = null;
    }
  };

  // Handler for navigating to user's DM
  const handleNavigateToDM = (user) => {
    // If a custom navigation handler is provided, use it
    if (onNavigateToDM) {
      onNavigateToDM(user);
      return;
    }

    // Otherwise, use the basic navigation
    if (user && user.name) {
      const dmRoute = `/home/dm/${user.name
        .replace(/\s+/g, "-")
        .toLowerCase()}`;

      // Create dummy DM data structure if needed for the route state
      const dmData = {
        dm: {
          userDisplay: {
            name: user.name,
            avatar: user.avatar,
          },
        },
        p: {
          _id: user.id || "temp-id", // Use the user ID if available or a temporary one
          participants: [
            {
              userDisplay: {
                name: user.name,
                avatar: user.avatar,
              },
            },
          ],
        },
      };

      // Navigate to the DM route with necessary data
      navigate(dmRoute, { state: { dmData } });

      // Hide the hover card
      setIsHovering(false);
    }
  };

  // Calculate hover card position based on avatar position in viewport
  useEffect(() => {
    if (!avatarRef.current || !isHovering) return;

    const calculatePosition = () => {
      const rect = avatarRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const distanceFromTop = rect.top;
      const distanceFromBottom = viewportHeight - rect.bottom;

      // If closer to the bottom of the viewport, position card above
      if (distanceFromBottom < 300) {
        setHoverPosition("top");
      } else {
        setHoverPosition("bottom");
      }
    };

    calculatePosition();

    // Recalculate on scroll or resize
    window.addEventListener("scroll", calculatePosition);
    window.addEventListener("resize", calculatePosition);

    return () => {
      window.removeEventListener("scroll", calculatePosition);
      window.removeEventListener("resize", calculatePosition);
    };
  }, [isHovering]);

  // Listen for screen size changes to hide hover card on small screens
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640 && isHovering) {
        setIsHovering(false);
      }
    };

    window.addEventListener("resize", handleResize);

    // Initial check
    handleResize();

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [isHovering]);

  // Handle mouse events for profile hover
  const handleProfileMouseEnter = () => {
    // Don't show hover card on small screens or when modals are open
    if (
      !showProfileHover ||
      showDeleteModal ||
      showMobileActions ||
      window.innerWidth < 640
    )
      return;

    // Clear any existing hide timeout
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }

    // Set a timeout to show the hover card
    showTimeoutRef.current = setTimeout(() => {
      setIsHovering(true);
    }, 300); // 300ms delay to prevent accidental triggers
  };

  const handleProfileMouseLeave = () => {
    // Clear the show timeout if mouse leaves before it triggers
    if (showTimeoutRef.current) {
      clearTimeout(showTimeoutRef.current);
      showTimeoutRef.current = null;
    }

    // Set a timeout to hide the card (delayed to allow moving to the card)
    hideTimeoutRef.current = setTimeout(() => {
      setIsHovering(false);
    }, 300);
  };

  // Handle mouse events for the hover card itself
  const handleCardMouseEnter = () => {
    // Clear hide timeout if it exists
    if (hideTimeoutRef.current) {
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = null;
    }
  };

  const handleCardMouseLeave = () => {
    // Set timeout to hide the card
    hideTimeoutRef.current = setTimeout(() => {
      setIsHovering(false);
    }, 300);
  };

  // Handle click on avatar or name to navigate to DM
  const handleAvatarClick = (e) => {
    if (!message?.senderDisplay) return;

    e.stopPropagation();

    // Navigate to the sender's DM
    handleNavigateToDM({
      id: message.senderId,
      name: message.senderDisplay.name,
      avatar: message.senderDisplay.avatar || userAvatar,
    });
  };

  // Clean up timeouts on unmount
  useEffect(() => {
    return () => {
      if (showTimeoutRef.current) clearTimeout(showTimeoutRef.current);
      if (hideTimeoutRef.current) clearTimeout(hideTimeoutRef.current);
      if (longPressTimeoutRef.current)
        clearTimeout(longPressTimeoutRef.current);
    };
  }, []);

  // Format timestamp
  const formatTimestamp = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  // Handle message deletion
  const handleDelete = () => {
    // Close the hover card if it's open
    setIsHovering(false);
    setShowDeleteModal(true);
    setShowMobileActions(false);
  };

  // Handle message edit
  const handleEdit = () => {
    // Close the hover card if it's open
    setIsHovering(false);
    setIsEditing(true);
    setEditedText(message?.text || "");
    setEditAttachments(message?.attachments || []);
    setShowMobileActions(false);
  };

  const elements = document.querySelectorAll(".remove-z-index");
  if (showDeleteModal) {
    elements.forEach((el) => el.classList.add("!z-0"));
  } else {
    elements.forEach((el) => el.classList.remove("!z-0"));
  }

  // Handle reaction from toolbar
  const handleToolbarReaction = () => {
    setShowToolbarEmojiPicker(!showToolbarEmojiPicker);
    setShowMobileActions(false);
  };

  // Handle emoji selection from toolbar picker
  const handleToolbarEmojiSelect = (emoji) => {
    handleReactionUpdate(() => {
      onAddReaction(message._id, emoji);
    });
    setShowToolbarEmojiPicker(false);
  };

  // Save edited message
  const saveEdit = (newText) => {
    if (onEditMessage && message) {
      // Make sure to pass the message and the new text to the parent component
      onEditMessage(message, newText);
    }
    setIsEditing(false);
  };

  // Cancel editing
  const cancelEdit = () => {
    setEditedText(message?.text || "");
    setEditAttachments(message?.attachments || []);
    setIsEditing(false);
  };

  // Helper function to render markdown text with enhanced bold and italic support
  const renderFormattedText = (text) => {
    if (!text) return null;

    // Fix problematic URL patterns that might have been pasted
    let fixedText = text;

    // Fix URLs that appear as url[url](url) - common in some copy-paste operations
    fixedText = fixedText.replace(/(\S+)\[\1\]\(\1\)/g, "$1");

    // Fix markdown links where the text and URL are identical but duplicated
    fixedText = fixedText.replace(/\[(\S+)\]\(\1\)/g, "$1");

    // Auto-detect plain URLs in the text and convert them to markdown links
    const urlRegex = /(https?:\/\/[^\s]+)|(www\.[^\s]+)/g;
    const textWithLinks = fixedText.replace(urlRegex, (url) => {
      // Skip URLs that are already inside markdown links
      const prevText = fixedText.substring(
        Math.max(0, fixedText.indexOf(url) - 30),
        fixedText.indexOf(url)
      );
      if (prevText.includes("](") && !prevText.includes("](").endsWith("\\")) {
        return url;
      }

      // Create a markdown link for plain URLs
      return `[${url}](${url.startsWith("http") ? url : "https://" + url})`;
    });

    const elements = document.querySelectorAll(".remove-z-index");
    if (showDeleteModal) {
      elements.forEach((el) => el.classList.add("!z-0"));
    } else {
      elements.forEach((el) => el.classList.remove("!z-0"));
    }

    // Check if text contains markdown elements that need to be rendered
    // Special focus on bold and italic syntax
    const hasMarkdown = /[*_#>~`]|\[.+\]\(.+\)/.test(textWithLinks);

    if (!hasMarkdown) {
      // Simple text rendering for messages without markdown
      return (
        <div className="whitespace-pre-wrap break-words">
          {textWithLinks.split("\n").map((line, i) => (
            <React.Fragment key={i}>
              {line}
              {i < textWithLinks.split("\n").length - 1 && <br />}
            </React.Fragment>
          ))}
        </div>
      );
    }

    return (
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Enhanced rendering for strong (bold) text
          strong: ({ node, ...props }) => {
            return (
              <span
                className="font-bold text-black dark:text-white"
                {...props}
              />
            );
          },
          // Enhanced rendering for emphasis (italic) text
          em: ({ node, ...props }) => {
            return <span className="italic" {...props} />;
          },
          // Custom rendering for list items
          li: ({ node, ...props }) => {
            const isTaskItem = typeof props.checked === "boolean";
            return (
              <li
                className={
                  isTaskItem
                    ? "task-list-item flex items-start"
                    : "list-item flex items-start"
                }
                style={{ marginBottom: "0px" }}
                {...props}
              />
            );
          },
          // Custom rendering for ordered and unordered lists
          ol: ({ node, ...props }) => {
            return (
              <ol className="list-decimal pl-5 my-2 space-y-1" {...props} />
            );
          },
          ul: ({ node, ...props }) => {
            return <ul className="list-disc pl-5 my-2 space-y-1" {...props} />;
          },
          // Proper paragraph spacing - minimal spacing between paragraphs
          p: ({ node, ...props }) => {
            return <p className="leading-tight my-0" {...props} />;
          },
          // Make links clickable and open in new tab
          a: ({ node, ...props }) => {
            return (
              <a
                className="text-blue-500 hover:underline"
                target="_blank"
                rel="noopener noreferrer"
                {...props}
                onClick={(e) => {
                  // If no href or javascript: protocol, prevent default behavior
                  if (!props.href || props.href.startsWith("javascript:")) {
                    e.preventDefault();
                    return;
                  }

                  // If no protocol and not a relative URL, add https://
                  if (
                    !props.href.match(/^[a-zA-Z]+:\/\//) &&
                    !props.href.startsWith("/")
                  ) {
                    window.open(
                      `https://${props.href}`,
                      "_blank",
                      "noopener,noreferrer"
                    );
                    e.preventDefault();
                  }
                }}
              />
            );
          },
          // Set line breaks to match exactly what's in the text
          br: () => <br style={{ marginBottom: 0 }} />,
          // Enhanced rendering for code blocks
          code: ({ node, inline, className, children, ...props }) => {
            const match = /language-(\w+)/.exec(className || "");
            return !inline ? (
              <pre className="bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                <code
                  className={`${
                    match ? `language-${match[1]}` : ""
                  } text-sm font-mono`}
                  {...props}
                >
                  {children}
                </code>
              </pre>
            ) : (
              <code
                className="bg-gray-100 dark:bg-gray-800 px-1 py-0.5 rounded text-sm font-mono"
                {...props}
              >
                {children}
              </code>
            );
          },
        }}
      >
        {textWithLinks}
      </ReactMarkdown>
    );
  };

  // Style for profile hover card based on state
  const profileCardStyle = {
    opacity: isHovering ? 1 : 0,
    pointerEvents: isHovering ? "auto" : "none",
  };

  const dispatch = useDispatch();

  const handleThreads = (msg) => {
    setThreadsMessage(true);
    setSelectedThreadsMsg(msg);
    dispatch(fetchThreadMessages(msg._id));
  };

  return (
    <>
      <div
        className={`w-full relative ${
          isFirstInGroup
            ? "message-group-item first mt-3"
            : "message-group-item subsequent mt-1"
        }`}
        ref={messageRef}
        style={{
          scrollSnapAlign: isReactionUpdate ? "none" : "",
          contain: "layout style",
        }}
      >
        {/* Add connector line for subsequent messages in a group */}
        {!isFirstInGroup && <div className="message-group-connector" />}

        <div
          className={`${
            isFirstInGroup
              ? "py-1 px-1 pl-3 sm:pl-5 pr-3"
              : "py-1 px-1 pl-3 sm:pl-5 pr-3"
          } 
      flex items-start group h-full dark:hover:bg-[#222529] hover:bg-[#F8F8F8] 
      relative justify-between w-full cursor-pointer`}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchMove={handleTouchMove}
          onTouchCancel={handleTouchEnd}
        >
          <div className="flex gap-2 w-full">
            {/* User Avatar with Hover Card for first message in a group
              OR Time display for consecutive messages */}
            <div
              className={`${showProfileHover ? "group relative" : "h-fit"}  
                       ${
                         isFirstInGroup ? "size-9 items-center" : "w-9 pt-[2px]"
                       } 
                       flex justify-center`}
              onMouseEnter={
                isFirstInGroup && !showDeleteModal
                  ? handleProfileMouseEnter
                  : null
              }
              onMouseLeave={isFirstInGroup ? handleProfileMouseLeave : null}
            >
              {isFirstInGroup ? (
                <>
                  <img
                    ref={avatarRef}
                    className="rounded-lg cursor-pointer"
                    width={36}
                    height={36}
                    src={avatar}
                    alt={`${message?.senderDisplay?.name}'s avatar`}
                    onClick={handleAvatarClick}
                  />
                </>
              ) : (
                <div className="text-[8px] pt-[3px] text-gray-500 text-nowrap dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                  {formatTimestamp(message.createdAt)}
                </div>
              )}
            </div>
            {/* Message Content */}
            <div className="w-full">
              {/* Message Header - only shown for first message in a group */}
              {isFirstInGroup && (
                <div className="flex items-baseline">
                  <div className="relative group">
                    <div
                      className="text-[#1D1C1D] flex items-baseline gap-1 leading-[100%] text-sm dark:!text-[#CBCCCD] font-bold cursor-pointer capitalize"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleAvatarClick(e);
                      }}
                    >
                      {message.senderDisplay?.name}{" "}
                      <span className="text-[#434348] dark:text-[#A1A1A3] text-[10px] font-normal leading-[100%]">
                        {formatTimestamp(message.createdAt)}
                      </span>
                    </div>
                  </div>
                  {message.isEdited && (
                    <span className="text-[#434348] dark:text-[#A1A1A3] font-normal text-[10px] ml-1">
                      (edited)
                    </span>
                  )}
                </div>
              )}

              <div onClick={(e) => e.stopPropagation()}>
                {isEditing ? (
                  /* Use MessageEditBox for editing */
                  <MessageEditBox
                    initialText={editedText}
                    onSave={saveEdit}
                    onCancel={cancelEdit}
                    attachments={editAttachments}
                    setAttachments={setEditAttachments}
                  />
                ) : (
                  <div
                    className={`text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal break-all text-wrap ${
                      isFirstInGroup ? "mt-1" : "mt-0"
                    }`}
                  >
                    {/* Use the enhanced text rendering function with bold/italic support */}
                    {renderFormattedText(message?.text)}
                  </div>
                )}

                {/* Link Previews - only show when not editing */}
                {!isEditing &&
                  message?.linkPreviews &&
                  message?.linkPreviews?.length > 0 && (
                    <div className="mt-2 pb-2">
                      {message?.linkPreviews.map((preview, index) => (
                        <div
                          key={`${message?.id}-preview-${index}`}
                          className="border border-gray-200 w-[300px] h-[80px] dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 mb-2 relative"
                        >
                          <div className="flex flex-col sm:flex-row">
                            {/* Preview image */}
                            {preview.image && (
                              <div className="w-full sm:w-1/3 h-20 sm:max-h-none overflow-hidden rounded-md bg-gray-200 dark:bg-gray-700">
                                <img
                                  src={preview.image}
                                  alt={preview.title || "Link preview"}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            )}

                            {/* Preview content */}
                            <div className="p-2 flex-1">
                              {/* Domain */}
                              <div className="text-[6px] text-gray-500 dark:text-gray-400 flex items-center mb-1">
                                <ExternalLink size={12} className="mr-1" />
                                {preview.domain}
                              </div>

                              {/* Title */}
                              <h3 className="font-medium text-[7px] text-gray-900 dark:text-gray-100 mb-1">
                                {preview.title || "No title available"}
                              </h3>

                              {/* Description */}
                              <p className="text-[7px] text-gray-700 dark:text-gray-300 line-clamp-2">
                                {preview.description ||
                                  "No description available"}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                {/* Enhanced Attachments - only show when not editing */}
                {!isEditing && message?.attachments && (
                  <div className="mt-2">
                    {/* Handle single attachment (legacy format) */}
                    {!Array.isArray(message.attachments) && (
                      <div className="attachment-item">
                        {renderSingleAttachment(message.attachments, 0)}
                      </div>
                    )}

                    {/* Handle multiple attachments (new array format) */}
                    {Array.isArray(message.attachments) &&
                      message.attachments.map((attachment, index) => (
                        <div
                          key={`${message._id}-attachment-${index}`}
                          className="attachment-item mb-2"
                        >
                          {renderSingleAttachment(attachment, index)}
                        </div>
                      ))}
                  </div>
                )}

                {/* Enhanced Reactions section - only show when not editing and there are reactions */}
                {!isEditing && (
                  <MessageReactions
                    reactions={message?.reactions || []}
                    onAddReaction={onAddReaction}
                    onRemoveReaction={onRemoveReaction}
                    currentUserId={currentUser?._id}
                    messageId={message._id}
                    onReactionUpdate={handleReactionUpdate}
                  />
                )}

                {/* Show replies if message has them - only show when not editing */}
                {/* {!isEditing &&
                  message?.replies &&
                  message?.replies.length > 0 && (
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex items-center gap-1">
                        <img
                          className="size-[20px] rounded-sm"
                          src={avatar}
                          alt="profile image"
                        />
                        <img
                          className="size-[20px] rounded-sm"
                          src={avatar}
                          alt="profile image"
                        />
                      </div>
                      <div className="text-[#1264a3] dark:text-[#0091CA] text-xs leading-[100%] font-medium">
                        <span className="cursor-pointer">
                          {message?.replies.length} replies
                        </span>{" "}
                        <span className="text-dark-900">
                          Last reply today at 08:05
                        </span>
                      </div>
                    </div>
                  )} */}
                {!isEditing && message?.threadReplyCount > 0 && (
                  <div
                    className="flex items-center justify-between mt-2 px-3 py-2 rounded-md border border-[#3A3B3C] bg-[#1D1D1D] cursor-pointer group hover:bg-[#2A2A2A] transition-colors duration-200"
                    onClick={() => handleThreads(message)}
                  >
                    {/* Left Section - Avatar + Reply Info */}
                    <div className="flex items-center gap-2">
                      {/* Avatar(s) of repliers */}
                      <div className="flex -space-x-1">
                        <img
                          src={message?.senderDisplay?.avatar}
                          alt="avatar"
                          className="size-[20px] rounded-sm border border-[#2A2A2A]"
                        />
                      </div>

                      {/* Reply count and View thread text */}
                      <span className="text-sm font-medium text-[#1A8CFF]">
                        {message?.threadReplyCount}{" "}
                        {message?.threadReplyCount === 1 ? "reply" : "replies"}
                      </span>
                      <span className="text-sm text-white opacity-70 group-hover:underline">
                        View thread
                      </span>
                    </div>

                    {/* Right chevron icon */}
                    <div className="text-white opacity-50 group-hover:opacity-80">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth="2"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          {/* Message actions toolbar - visible for ALL messages when hovered */}
          <div
            className={`ml-auto absolute dark:bg-[#1A1D21] bg-white right-3 -top-4 px-2 py-1 border rounded-lg opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity z-10 shadow-lg`}
            onClick={(e) => e.stopPropagation()} // Prevent message click events
          >
            {!isEditing && (
              <>
                {/* Reaction button - available for all messages */}
                <div className="relative size-[23px]">
                  <button
                    onClick={handleToolbarReaction}
                    className="text-gray-500 cursor-pointer duration-300 hover:text-yellow-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                    title="Add reaction"
                    aria-label="Add reaction"
                  >
                    <Smile size={16} />
                  </button>

                  {showToolbarEmojiPicker && (
                    <EmojiReactionPicker
                      onEmojiSelect={handleToolbarEmojiSelect}
                      onClose={() => setShowToolbarEmojiPicker(false)}
                      position="top"
                    />
                  )}
                </div>

                {/* Thread button - available for all messages */}
                <button
                  onClick={() => {
                    handleThreads(message);
                  }}
                  className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  title="Reply in thread"
                  aria-label="Reply in thread"
                >
                  <MessageCircleMore size={16} />
                </button>

                {/* Edit and Delete buttons - only for current user's messages */}
                {isOwnMessage && (
                  <>
                    <button
                      onClick={handleEdit}
                      className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Edit message"
                      aria-label="Edit message"
                    >
                      <Edit size={16} />
                    </button>
                    <button
                      onClick={handleDelete}
                      className="text-gray-500 cursor-pointer duration-300 hover:text-red-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                      title="Delete message"
                      aria-label="Delete message"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile action popup - shown on long press */}
        {showMobileActions && (
          <MobileMessageActions
            onEdit={handleEdit}
            onDelete={handleDelete}
            onReaction={handleToolbarReaction}
            onClose={() => setShowMobileActions(false)}
            isOwnMessage={isOwnMessage}
          />
        )}
      </div>
      {/* Profile hover card with interactive events - hidden on mobile */}
      {showProfileHover && (
        <div
          ref={cardRef}
          style={profileCardStyle}
          className="sm:block hidden absolute z-50 bg-white" // Hide on small screens
        >
          <ProfileHoverCard
            user={{
              id: message.senderId,
              name: message?.senderDisplay?.name,
              avatar: avatar,
              isActive: message?.senderDisplay?.isActive,
              title: message?.senderDisplay?.title,
              bio: message?.senderDisplay?.bio,
              email: message?.senderDisplay?.email,
              phone: message?.senderDisplay?.phone,
              joinedDate: message?.senderDisplay?.joinedDate || new Date(),
            }}
            position={hoverPosition}
            onMouseEnter={handleCardMouseEnter}
            onMouseLeave={handleCardMouseLeave}
            onMessageUser={handleNavigateToDM}
          />
        </div>
      )}
      {showDeleteModal && (
        <div
          className="!fixed top-0 left-0 p-6 w-full h-screen z-[90] flex items-center justify-center"
          aria-modal="true"
          role="dialog"
          onClick={(e) => e.stopPropagation()} // Prevent clicks from propagating to parent
        >
          <div
            className="absolute top-0 z-50 left-0 w-full h-full bg-[#0009]"
            onClick={() => setShowDeleteModal(false)}
          ></div>
          <div className="md:m-6 overflow-hidden relative max-w-[595px] z-[52] pb-5 pt-3 bg-white w-full dark:bg-[#1A1D21] rounded-xl border">
            <div className="flex items-center justify-between mb-5 pl-3 md:pl-5 md:pr-2">
              <h2 className="md:text-xl text-lg lg:text-[22px] text-dark-900 dark:text-[#d1d2d3] font-bold">
                Delete message
              </h2>
              <div className="w-fit p-1 duration-300 cursor-pointer rounded-md ">
                <X
                  className="size-7 md:size-8 dark:hover:bg-[#222529] dark:hover:text-[#d1d2d3] hover:bg-[#F6F6F6] p-1 rounded-md hover:text-dark-900 text-[#606060]"
                  onClick={() => setShowDeleteModal(false)}
                />
              </div>
            </div>
            <p className="text-dark-900 px-3 md:px-5 text-[15px] leading-[133%] dark:text-[#d1d2d3]">
              Are you sure you want to delete this message? This action cannot
              be undone.
            </p>
            <div className="md:px-5 px-3 mt-4">
              <div className="border p-3 md:p-4 rounded-md">
                <div className="flex items-start gap-3">
                  <img
                    src={message?.senderDisplay?.avatar ?? ProfileImg}
                    width={24}
                    height={24}
                    alt="profile image"
                  />
                  <div>
                    <h2 className="font-bold text-dark-900 leading-[100%] dark:text-[#d1d2d3]">
                      {message?.senderDisplay?.name}{" "}
                      <span className="font-normal text-xs dark:text-[#d1d2d3] text-[#616061]">
                        {formatTimestamp(message?.createdAt)}
                      </span>
                    </h2>
                    <p className="text-dark-900 break-all max-md:hidden mt-1 text-[15px] leading-[133%] dark:text-[#d1d2d3]">
                      {message?.text?.length > 100
                        ? message?.text.substring(0, 100) + "..."
                        : message?.text}
                    </p>
                  </div>
                </div>
                <p className="text-dark-900 md:hidden mt-1 text-[15px] leading-[133%] dark:text-[#d1d2d3]">
                  {message?.text?.length > 100
                    ? message?.text.substring(0, 100) + "..."
                    : message?.text}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 px-3 md:px-5 mt-5">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="border px-4 cursor-pointer dark:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteMessage(message);
                  setShowDeleteModal(false);
                }}
                className="px-4 cursor-pointer py-2 bg-[#E01E5A] font-bold hover:bg-red-600 text-white rounded-md transition-colors flex items-center"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MessageDisplay;
