import React, { useCallback, useEffect } from "react";
import MessageDisplay from "./MessageDisplay";
import { onEmitSocket } from "../../service/Sockets/socket";
import { SOCKET_EVENTS } from "../../service/config";
import { useSelector } from "react-redux";
import { user } from "../../store/auth/slice";

/**
 * MessageGroup component that handles the grouping of messages from the same sender
 * within a specific time threshold
 */
const MessageGroup = ({
  messages,
  userAvatar,
  onAddReaction,
  onDeleteMessage,
  setShowProfileModal,
  onEditMessage,
  currentUser,
  setThreadsMessage,
  threadsMessage,
  setSelectedThreadsMsg,
  onRemoveReaction,
}) => {
  // Time threshold for grouping messages (5 minutes)
  const TIME_THRESHOLD = 5 * 60 * 1000;

  // Group messages by sender and time
  const groupedMessages = [];
  let currentGroup = [];

  messages.forEach((message, index) => {
    const isFirstMessage = index === 0;

    if (isFirstMessage) {
      // Start the first group
      currentGroup = [message];
    } else {
      const prevMessage = messages[index - 1];
      const currentTime = new Date(message.createdAt).getTime();
      const prevTime = new Date(prevMessage.createdAt).getTime();
      const timeDiff = currentTime - prevTime;

      // Check if this message should start a new group:
      // 1. Different sender than the previous message
      // 2. Same sender but more than TIME_THRESHOLD minutes have passed
      if (
        message.senderId !== prevMessage.senderId ||
        timeDiff > TIME_THRESHOLD
      ) {
        // Finish current group and start a new one
        if (currentGroup.length > 0) {
          groupedMessages.push([...currentGroup]);
        }
        currentGroup = [message];
      } else {
        // Add to current group
        currentGroup.push(message);
      }
    }

    // Handle the last message
    if (index === messages.length - 1 && currentGroup.length > 0) {
      groupedMessages.push([...currentGroup]);
    }
  });

  // Create handlers for individual message actions
  const handleDeleteMessage = (message) => {
    // Call the parent's onDeleteMessage with just this specific message
    if (onDeleteMessage) {
      onDeleteMessage(message);
    }
  };

  const handleEditMessage = (message, newText) => {
    // Call the parent's onEditMessage with just this specific message
    if (onEditMessage) {
      onEditMessage(message, newText);
    }
  };

  return (
    <div className="message-groups space-y-1">
      {groupedMessages.map((group, groupIndex) => (
        <div
          key={`group-${groupIndex}`}
          className="message-group-container relative"
        >
          {/* Optional: Add a timestamp for the group if you want to show when the conversation started */}
          {groupIndex > 0 && (
            <div className="group-time-gap">
              {shouldShowTimeGap(
                groupedMessages[groupIndex - 1][0],
                group[0]
              ) && (
                <div className="text-xs text-center text-gray-500 my-2 dark:text-gray-400">
                  {formatTimeGap(group[0].createdAt)}
                </div>
              )}
            </div>
          )}

          {/* Render each message in the group */}
          {group.map((message, messageIndex) => (
            <MessageDisplay
              key={message._id || `${groupIndex}-${messageIndex}`}
              message={message}
              userAvatar={userAvatar}
              onAddReaction={onAddReaction}
              showProfileHover={true}
              threadsMessage={threadsMessage}
              setThreadsMessage={setThreadsMessage}
              onDeleteMessage={handleDeleteMessage}
              onEditMessage={handleEditMessage}
              setShowProfileModal={setShowProfileModal}
              isFirstInGroup={messageIndex === 0} // Only the first message in group shows full header
              currentUser={currentUser}
              setSelectedThreadsMsg={setSelectedThreadsMsg}
              onRemoveReaction={onRemoveReaction}
            />
          ))}
        </div>
      ))}
    </div>
  );
};

// Helper function to determine if we should show a time gap between groups
const shouldShowTimeGap = (prevGroupLastMessage, currentGroupFirstMessage) => {
  const prevTime = new Date(prevGroupLastMessage.createdAt).getTime();
  const currentTime = new Date(currentGroupFirstMessage.createdAt).getTime();
  const timeDiff = currentTime - prevTime;

  // Show a time gap if more than 30 minutes between groups
  return timeDiff > 30 * 60 * 1000;
};

// Helper function to format the time gap
const formatTimeGap = (timestamp) => {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};

export default MessageGroup;
