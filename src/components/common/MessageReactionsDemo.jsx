import React, { useState, useRef, useEffect } from 'react';
import { Download, ExternalLink, Trash2, Edit, X, MessageCircleMore } from 'lucide-react';

// Mock emoji picker since we can't import the actual library in this environment
// In your actual implementation, use: import EmojiPicker from 'emoji-picker-react';
const EmojiPicker = ({ onEmojiClick, className }) => {
  const emojis = ['😀', '😂', '🥰', '😍', '🤔', '👍', '👎', '❤️', '🔥', '💯', '👏', '🎉', '😢', '😮', '🙄', '😤'];
  
  return (
    <div className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg ${className}`}>
      <div className="grid grid-cols-8 gap-2 max-w-[280px]">
        {emojis.map(emoji => (
          <button
            key={emoji}
            onClick={() => onEmojiClick({ emoji })}
            className="text-lg hover:bg-gray-100 dark:hover:bg-gray-700 p-1 rounded transition-colors"
          >
            {emoji}
          </button>
        ))}
      </div>
    </div>
  );
};

const EmojiReactionPicker = ({ onEmojiSelect, onClose, position = 'top' }) => {
  const pickerRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (pickerRef.current && !pickerRef.current.contains(event.target)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  const handleEmojiClick = (emojiData) => {
    onEmojiSelect(emojiData.emoji);
    onClose();
  };

  return (
    <div 
      ref={pickerRef}
      className={`absolute z-50 ${
        position === 'top' 
          ? 'bottom-full mb-2' 
          : 'top-full mt-2'
      } right-0`}
    >
      <EmojiPicker onEmojiClick={handleEmojiClick} />
    </div>
  );
};

const MessageReactions = ({ 
  reactions = [], 
  onAddReaction, 
  onRemoveReaction, 
  currentUserId,
  messageId 
}) => {
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleReactionClick = (emoji) => {
    const existingReaction = reactions.find(r => r.emoji === emoji);
    const userReacted = existingReaction?.users?.includes(currentUserId);

    if (userReacted) {
      onRemoveReaction(messageId, emoji);
    } else {
      onAddReaction(messageId, emoji);
    }
  };

  const handleEmojiSelect = (emoji) => {
    onAddReaction(messageId, emoji);
    setShowEmojiPicker(false);
  };

  return (
    <div className="flex items-center gap-1 mt-2 flex-wrap">
      {reactions.map((reaction, i) => {
        const userReacted = reaction.users?.includes(currentUserId);
        return (
          <button
            key={`reaction-${i}`}
            onClick={() => handleReactionClick(reaction.emoji)}
            className={`h-6 min-w-9 rounded-full flex justify-center items-center gap-1 text-xs cursor-pointer px-2 transition-colors ${
              userReacted
                ? 'bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 border border-blue-300 dark:border-blue-600'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
          >
            <span>{reaction.emoji}</span>
            <span className="font-medium">{reaction.count}</span>
          </button>
        );
      })}
      
      <div className="relative">
        <button
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          className="cursor-pointer bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 w-7 h-6 rounded-full flex items-center justify-center transition-colors"
          title="Add reaction"
        >
          <span className="text-xs">+</span>
        </button>
        
        {showEmojiPicker && (
          <EmojiReactionPicker
            onEmojiSelect={handleEmojiSelect}
            onClose={() => setShowEmojiPicker(false)}
            position="top"
          />
        )}
      </div>
    </div>
  );
};

const MessageDisplay = ({
  message,
  currentUser,
  onAddReaction,
  onRemoveReaction,
  onDeleteMessage,
  onEditMessage,
  isFirstInGroup = true,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const formatTimestamp = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleDelete = () => {
    setShowDeleteModal(true);
  };

  const saveEdit = (newText) => {
    onEditMessage(message, newText);
    setIsEditing(false);
  };

  return (
    <div className={`w-full relative ${isFirstInGroup ? 'mt-3' : 'mt-1'}`}>
      <div className="py-1 px-3 sm:px-5 flex items-start group hover:bg-gray-50 dark:hover:bg-gray-800 relative justify-between w-full">
        <div className="flex gap-3 w-full">
          {/* Avatar or Time */}
          <div className={`${isFirstInGroup ? 'size-9' : 'w-9 pt-1'} flex justify-center`}>
            {isFirstInGroup ? (
              <img
                className="rounded-lg"
                width={36}
                height={36}
                src={message.senderDisplay?.avatar || '/api/placeholder/36/36'}
                alt={`${message.senderDisplay?.name}'s avatar`}
              />
            ) : (
              <div className="text-xs text-gray-500 dark:text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity">
                {formatTimestamp(message.createdAt)}
              </div>
            )}
          </div>

          {/* Message Content */}
          <div className="w-full">
            {/* Message Header - only for first in group */}
            {isFirstInGroup && (
              <div className="flex items-baseline gap-2">
                <span className="text-gray-900 dark:text-gray-100 text-sm font-bold">
                  {message.senderDisplay?.name}
                </span>
                <span className="text-gray-500 dark:text-gray-400 text-xs">
                  {formatTimestamp(message.createdAt)}
                </span>
                {message.isEdited && (
                  <span className="text-gray-500 dark:text-gray-400 text-xs">
                    (edited)
                  </span>
                )}
              </div>
            )}

            {/* Message Content */}
            <div className={`text-sm text-gray-900 dark:text-gray-100 ${isFirstInGroup ? 'mt-1' : ''}`}>
              {isEditing ? (
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    defaultValue={message.text}
                    className="flex-1 p-2 border rounded"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        saveEdit(e.target.value);
                      }
                      if (e.key === 'Escape') {
                        setIsEditing(false);
                      }
                    }}
                    autoFocus
                  />
                  <button 
                    onClick={() => setIsEditing(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X size={16} />
                  </button>
                </div>
              ) : (
                <div className="whitespace-pre-wrap break-words">
                  {message.text}
                </div>
              )}
            </div>

            {/* Reactions */}
            {!isEditing && (
              <MessageReactions
                reactions={message.reactions || []}
                onAddReaction={onAddReaction}
                onRemoveReaction={onRemoveReaction}
                currentUserId={currentUser?._id}
                messageId={message._id}
              />
            )}
          </div>
        </div>

        {/* Message Actions - only for current user's messages */}
        {currentUser && message.senderId === currentUser._id && (
          <div className="ml-auto absolute bg-white dark:bg-gray-800 right-3 -top-4 px-2 py-1 border rounded-lg opacity-0 group-hover:opacity-100 flex items-center gap-2 transition-opacity z-10 shadow-lg">
            {!isEditing && (
              <>
                <button
                  onClick={handleEdit}
                  className="text-gray-500 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  title="Edit message"
                >
                  <Edit size={16} />
                </button>
                <button
                  onClick={handleDelete}
                  className="text-gray-500 hover:text-red-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                  title="Delete message"
                >
                  <Trash2 size={16} />
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Delete Message</h3>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              Are you sure you want to delete this message? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onDeleteMessage(message);
                  setShowDeleteModal(false);
                }}
                className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Demo Component
const MessageReactionsDemo = () => {
  const [messages, setMessages] = useState([
    {
      _id: '1',
      text: 'Hey everyone! Just wanted to share this awesome news with you all! 🎉',
      senderId: 'user1',
      senderDisplay: {
        name: 'John Doe',
        avatar: '/api/placeholder/36/36'
      },
      createdAt: new Date(Date.now() - 120000),
      reactions: [
        { emoji: '👍', count: 3, users: ['user2', 'user3', 'user4'] },
        { emoji: '🎉', count: 2, users: ['user2', 'user5'] },
      ]
    },
    {
      _id: '2',
      text: 'That sounds great! Looking forward to it.',
      senderId: 'user2',
      senderDisplay: {
        name: 'Jane Smith',
        avatar: '/api/placeholder/36/36'
      },
      createdAt: new Date(Date.now() - 60000),
      reactions: [
        { emoji: '❤️', count: 1, users: ['user1'] },
      ]
    },
    {
      _id: '3',
      text: 'This is my message that I can edit and delete!',
      senderId: 'current-user',
      senderDisplay: {
        name: 'You',
        avatar: '/api/placeholder/36/36'
      },
      createdAt: new Date(),
      reactions: []
    }
  ]);

  const currentUser = { _id: 'current-user', name: 'You' };

  const handleAddReaction = (messageId, emoji) => {
    setMessages(prevMessages =>
      prevMessages.map(message => {
        if (message._id === messageId) {
          const existingReaction = message.reactions?.find(r => r.emoji === emoji);
          
          if (existingReaction) {
            // Add user to existing reaction
            if (!existingReaction.users.includes(currentUser._id)) {
              return {
                ...message,
                reactions: message.reactions.map(r =>
                  r.emoji === emoji
                    ? { ...r, count: r.count + 1, users: [...r.users, currentUser._id] }
                    : r
                )
              };
            }
          } else {
            // Create new reaction
            return {
              ...message,
              reactions: [
                ...(message.reactions || []),
                { emoji, count: 1, users: [currentUser._id] }
              ]
            };
          }
        }
        return message;
      })
    );
  };

  const handleRemoveReaction = (messageId, emoji) => {
    setMessages(prevMessages =>
      prevMessages.map(message => {
        if (message._id === messageId) {
          return {
            ...message,
            reactions: message.reactions
              ?.map(r => {
                if (r.emoji === emoji && r.users.includes(currentUser._id)) {
                  const newUsers = r.users.filter(id => id !== currentUser._id);
                  return { ...r, count: r.count - 1, users: newUsers };
                }
                return r;
              })
              .filter(r => r.count > 0)
          };
        }
        return message;
      })
    );
  };

  const handleDeleteMessage = (message) => {
    setMessages(prevMessages => prevMessages.filter(m => m._id !== message._id));
  };

  const handleEditMessage = (message, newText) => {
    setMessages(prevMessages =>
      prevMessages.map(m =>
        m._id === message._id
          ? { ...m, text: newText, isEdited: true }
          : m
      )
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-gray-50 dark:bg-gray-900 min-h-screen">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Message Reactions Demo
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
            Click the + button to add reactions, click existing reactions to toggle them
          </p>
        </div>
        
        <div className="p-4 space-y-1">
          {messages.map((message, index) => {
            const prevMessage = messages[index - 1];
            const isFirstInGroup = !prevMessage || prevMessage.senderId !== message.senderId;
            
            return (
              <MessageDisplay
                key={message._id}
                message={message}
                currentUser={currentUser}
                onAddReaction={handleAddReaction}
                onRemoveReaction={handleRemoveReaction}
                onDeleteMessage={handleDeleteMessage}
                onEditMessage={handleEditMessage}
                isFirstInGroup={isFirstInGroup}
              />
            );
          })}
        </div>
      </div>

      <div className="mt-6 p-4 bg-white dark:bg-gray-800 rounded-lg shadow">
        <h2 className="text-lg font-semibold mb-3 text-gray-900 dark:text-white">
          Features Implemented:
        </h2>
        <ul className="list-disc list-inside space-y-1 text-gray-700 dark:text-gray-300">
          <li>Emoji picker with common reactions</li>
          <li>Toggle reactions (add/remove by clicking)</li>
          <li>Visual feedback for user's own reactions</li>
          <li>Reaction counts and user tracking</li>
          <li>Edit and delete messages (for own messages)</li>
          <li>Mobile-friendly design</li>
          <li>Dark mode support</li>
        </ul>
      </div>
    </div>
  );
};

export default MessageReactionsDemo;