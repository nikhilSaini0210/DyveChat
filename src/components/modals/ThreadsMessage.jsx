"use client";
import React, {
  useEffect,
  useRef,
  useState,
  useCallback,
  useMemo,
} from "react";
import { useLocation, useNavigate } from "react-router-dom";
import ProfileImg from "../../assets/images/png/profile.png";
import { BookmarkPlus, Edit, SmilePlus, Trash2, X, Plus } from "lucide-react";
import EnhancedInputBox from "../common/InputBox";
import { motion, AnimatePresence } from "framer-motion";
import {
  getImageDimensions,
  getMediaDuration,
  getVideoDetails,
} from "../../utilis/mediaDetails";
import {
  convertTo12HourTime,
  formatMessageDate,
} from "../../utilis/dateFormatted";
import MessageEditBox from "../common/MessageEditBox";
import EmojiPicker from "../modals/EmojiPicker";
import { SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { useDispatch, useSelector } from "react-redux";
import { fetchThreadMessages } from "../../store/thread/action";
import { threadMessages, clearThreadMessages } from "../../store/thread/slice";

const ThreadsMessage = ({
  setThreadsMessage,
  threadsMessageCssMd,
  isThreadsOpen,
  threadsMessageCss,
  setIsThreadsOpen,
  workspaceProfileInfo,
  senderData,
  selectedThreadsMsg,
  isType,
}) => {
  const [newMessage, setNewMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [threadsMessages, setThreadsMessages] = useState(true);
  const modalRef = useRef(null);
  const [messages, setMessages] = useState([]);
  const messagesEndRef = useRef(null);
  const [editingMessageId, setEditingMessageId] = useState(null);
  const [editedText, setEditedText] = useState("");
  const [editAttachments, setEditAttachments] = useState([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [messageToReactTo, setMessageToReactTo] = useState(null);

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [messageToDelete, setMessageToDelete] = useState(null);

  const dispatch = useDispatch();
  const { threadData } = useSelector(threadMessages);

  useEffect(() => {
    if (threadData) {
      setMessages(threadData.replies);
    }
  }, [threadData]);

  useEffect(() => {
    if (selectedThreadsMsg?._id) {
      dispatch(fetchThreadMessages(selectedThreadsMsg._id));
    }

    return () => {
      dispatch(clearThreadMessages()); // Optional: clean up
    };
  }, [selectedThreadsMsg?._id, dispatch]);

  const location = useLocation();
  const prevLocationRef = useRef(location);

  const handleSendMessage = useCallback(
    async (messageData) => {
      const newMessageObj = {
        id: Date.now(),
        channelId: senderData?._id,
        text: messageData?.text || "",
        senderId: workspaceProfileInfo?._id,
        senderDisplay: {
          avatar: workspaceProfileInfo?.userDisplay?.avatar,
          name: workspaceProfileInfo?.userDisplay?.name,
        },
        attachments: null,
        reactions: [],
        blocks: [],
        richText: [],
        isEdited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (messageData.linkPreviews && messageData.linkPreviews.length > 0) {
        newMessageObj.linkPreviews = [...messageData.linkPreviews];
      }

      if (messageData.attachments && messageData.attachments.length > 0) {
        const firstAttachment = messageData.attachments[0];

        let fileType;
        let details = {};
        if (
          firstAttachment.isImage ||
          (firstAttachment.type && firstAttachment.type.startsWith("image/"))
        ) {
          fileType = "image";
          const dimensions = await getImageDimensions(firstAttachment.file);
          details = { ...details, ...dimensions };
        } else if (
          firstAttachment.isVideo ||
          (firstAttachment.type && firstAttachment.type.startsWith("video/"))
        ) {
          fileType = "video";
          const { duration, dimensions } = await getVideoDetails(
            firstAttachment.file
          );
          details = { ...details, duration, ...dimensions };
        } else if (
          firstAttachment.isAudio ||
          (firstAttachment.type && firstAttachment.type.startsWith("audio/"))
        ) {
          fileType = "audio";
          const duration = await getMediaDuration(
            firstAttachment.file,
            "audio"
          );
          details = { ...details, duration };
        } else {
          const extension = firstAttachment.name
            ?.split(".")
            .pop()
            ?.toLowerCase();
          if (["pdf"].includes(extension)) {
            fileType = "pdf";
          } else if (["doc", "docx"].includes(extension)) {
            fileType = "word";
          } else if (["xls", "xlsx", "csv"].includes(extension)) {
            fileType = "excel";
          } else {
            fileType = "file";
          }
        }

        newMessageObj.attachments = {
          filename: firstAttachment.name,
          type: fileType,
          extension: firstAttachment.name?.split(".").pop()?.toLowerCase(),
          url: firstAttachment.preview || "#",
          size: firstAttachment.size,
          duration: details?.duration,
          width: details?.dimensions?.width,
          height: details?.dimensions?.height,
        };
      }
      // await onEmitSocket({
      //   event: SOCKET_EVENTS.EMITTER.THREAD_REPLY,
      //   data: {
      //     replyTo: selectedThreadsMsg?._id,
      //     channelId: selectedThreadsMsg?.channelId,
      //     text: messageData?.text || "",
      //     senderId: workspaceProfileInfo?._id,
      //     senderDisplay: workspaceProfileInfo?.userDisplay,
      //     attachments: newMessageObj.attachments,
      //   },
      // });

      const socketData = {
        replyTo: selectedThreadsMsg?._id,
        text: messageData?.text || "",
        senderId: workspaceProfileInfo?._id,
        senderDisplay: workspaceProfileInfo?.userDisplay,
        attachments: newMessageObj.attachments,
      };

      // decide between channel or dm conversation ID
      if (isType === "dm") {
        socketData.dmConversationId = selectedThreadsMsg?.dmConversationId;
      } else {
        socketData.channelId = selectedThreadsMsg?.channelId;
      }

      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.THREAD_REPLY,
        data: socketData,
      });

      setMessages((prevMessages) => [...prevMessages, newMessageObj]);
    },
    [
      isType,
      selectedThreadsMsg?._id,
      selectedThreadsMsg?.channelId,
      selectedThreadsMsg?.dmConversationId,
      senderData?._id,
      workspaceProfileInfo?._id,
      workspaceProfileInfo?.userDisplay,
    ]
  );

  useEffect(() => {
    const prevPath = prevLocationRef.current.pathname;
    const currentPath = location.pathname;

    if (prevPath !== currentPath) {
      setThreadsMessage(false);
    }

    prevLocationRef.current = location;
  }, [location, setThreadsMessage]);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const handleEditClick = useCallback((messageToEdit) => {
    setEditingMessageId(messageToEdit.id);
    setEditedText(messageToEdit.text);
    setEditAttachments(
      messageToEdit.attachments ? [messageToEdit.attachments] : []
    );
  }, []);

  const saveEdit = useCallback(
    (updatedText, updatedAttachments) => {
      setMessages((prevMessages) =>
        prevMessages.map((msg) =>
          msg.id === editingMessageId
            ? {
                ...msg,
                text: updatedText,
                attachments:
                  updatedAttachments.length > 0 ? updatedAttachments[0] : null,
                isEdited: true,
                updatedAt: new Date(),
              }
            : msg
        )
      );
      setEditingMessageId(null);
      setEditedText("");
      setEditAttachments([]);
    },
    [editingMessageId]
  );

  const cancelEdit = useCallback(() => {
    setEditingMessageId(null);
    setEditedText("");
    setEditAttachments([]);
  }, []);

  const handleDeleteClick = useCallback((message) => {
    setMessageToDelete(message);
    setShowDeleteModal(true);
  }, []);

  const onDeleteMessage = useCallback((messageToDelete) => {
    setMessages((prevMessages) =>
      prevMessages.filter((msg) => msg.id !== messageToDelete.id)
    );
    setShowDeleteModal(false);
    setMessageToDelete(null);
  }, []);

  const formatFileSize = useCallback((bytes) => {
    if (bytes === undefined || bytes === null || isNaN(bytes)) {
      return "N/A";
    }
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  }, []);

  const formatTimestamp = useCallback((date) => {
    if (!date) return "";
    const d = new Date(date);
    return `${formatMessageDate(d)} at ${convertTo12HourTime(d)}`;
  }, []);

  const handleAddReaction = useCallback(
    (emoji) => {
      if (!messageToReactTo) return;

      setMessages((prevMessages) =>
        prevMessages.map((msg) => {
          if (msg.id === messageToReactTo.id) {
            const existingReactionIndex = msg.reactions.findIndex(
              (reaction) => reaction.emoji === emoji
            );

            if (existingReactionIndex > -1) {
              const updatedReactions = [...msg.reactions];
              const reaction = updatedReactions[existingReactionIndex];

              const userAlreadyReacted = reaction.userIds.includes(
                workspaceProfileInfo._id
              );

              if (userAlreadyReacted) {
                reaction.count -= 1;
                reaction.userIds = reaction.userIds.filter(
                  (id) => id !== workspaceProfileInfo._id
                );
                if (reaction.count === 0) {
                  updatedReactions.splice(existingReactionIndex, 1);
                }
              } else {
                reaction.count += 1;
                reaction.userIds.push(workspaceProfileInfo._id);
              }
              return { ...msg, reactions: updatedReactions };
            } else {
              return {
                ...msg,
                reactions: [
                  ...msg.reactions,
                  {
                    emoji: emoji,
                    count: 1,
                    userIds: [workspaceProfileInfo._id],
                  },
                ],
              };
            }
          }
          return msg;
        })
      );
      setShowEmojiPicker(false);
      setMessageToReactTo(null);
    },
    [messageToReactTo, workspaceProfileInfo?._id]
  );
  const handleEmojiSelectForInput = useCallback((emoji) => {
    setNewMessage((prevMessage) => prevMessage + emoji);
  }, []);

  return (
    <>
      <div className={`w-full h-full`} style={{ zIndex: 20 }}>
        <div
          className={`${threadsMessageCss && "!hidden"} ${
            threadsMessageCssMd && "!hidden"
          } absolute bg-black opacity-35 z-50 top-0 left-0 w-full h-full xl:hidden`}
          onClick={() => setThreadsMessage(false)}
        ></div>
        <div
          ref={modalRef}
          className={`${
            isThreadsOpen &&
            "max-md:!rounded-none pb-2 border rounded-xl shadow-lg"
          } ${threadsMessageCssMd && "max-md:!w-full max-lg:!h-full"} ${
            threadsMessageCss &&
            "overflow-hidden max-xl:!relative max-xl:!w-auto max-lg:!h-full"
          } h-full w-full max-sm:w-full max-xl:z-[51] max-xl:w-[500px] relative max-xl:fixed max-sm:max-w-none max-xl:right-0 max-xl:top-0 border-l
            dark:shadow-[none] max-lg:z-[70] max-md:!h-full max-lg:h-screen bg-white dark:bg-[#191B1E] flex flex-col`}
        >
          {/* Header */}
          {!threadsMessageCssMd && (
            <div
              className="text-lg font-bold text-dark-900 dark:text-white h-[65px] md:h-[57.77px] xl:h-[43.53px] px-4 flex items-center dark:bg-[#191B1E]
              border-b bg-white w-full justify-between shrink-0"
            >
              <div>Threads</div>
              {!isThreadsOpen && (
                <span
                  onClick={() => {
                    if (setIsThreadsOpen) {
                      setIsThreadsOpen(false);
                    }
                    setThreadsMessage(false);
                  }}
                >
                  <X className="cross-hover-effect cursor-pointer relative left-1" />
                </span>
              )}
            </div>
          )}

          {/* Main Content (scrollable) */}
          <div
            className={`${
              threadsMessageCssMd && "pt-4"
            } flex-1 overflow-y-auto py-2 space-y-2 scrollbar`}
          >
            <div>
              <div className="flex px-4 py-1 group dark:hover:bg-[#484b4f1a] hover:bg-[#F8F8F8] items-center gap-2 relative">
                <img
                  className="rounded-lg cursor-pointer"
                  width={36}
                  height={36}
                  src={selectedThreadsMsg?.senderDisplay?.avatar || ProfileImg}
                  alt="avatar"
                />
                <div className="relative group w-full">
                  <div className="flex items-center gap-1">
                    <div className="text-[#1D1C1D] flex items-baseline gap-1 leading-[100%] text-sm dark:!text-[#CBCCCD] font-bold cursor-pointer capitalize">
                      {selectedThreadsMsg?.senderDisplay?.name ||
                        "unknown user"}
                    </div>
                    <span className="text-[#616061] dark:text-[#A1A1A3] text-[10px] font-normal leading-[100%]">
                      {formatMessageDate(selectedThreadsMsg?.createdAt)} at{" "}
                      {convertTo12HourTime(selectedThreadsMsg?.createdAt)}
                    </span>
                  </div>
                  <p className="text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal break-all mt-1">
                    {selectedThreadsMsg?.text}
                  </p>
                  {selectedThreadsMsg?.attachments?.url && (
                    <div className="mt-2">
                      {selectedThreadsMsg.attachments.type?.startsWith(
                        "image"
                      ) && (
                        <img
                          src={selectedThreadsMsg.attachments.url}
                          alt={selectedThreadsMsg.attachments.filename}
                          className="max-w-xs h-auto rounded-md"
                        />
                      )}
                      {selectedThreadsMsg.attachments.type?.startsWith(
                        "video"
                      ) && (
                        <video
                          controls
                          src={selectedThreadsMsg.attachments.url}
                          className="max-w-xs h-auto rounded-md"
                        />
                      )}
                      {selectedThreadsMsg.attachments.type?.startsWith(
                        "audio"
                      ) && (
                        <audio
                          controls
                          src={selectedThreadsMsg.attachments.url}
                          className="w-full"
                        />
                      )}
                      {!["image", "video", "audio"].some((type) =>
                        selectedThreadsMsg.attachments.type?.startsWith(type)
                      ) && (
                        <a
                          href={selectedThreadsMsg.attachments.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline"
                        >
                          {selectedThreadsMsg.attachments.filename} (
                          {formatFileSize(selectedThreadsMsg.attachments.size)})
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
              {messages?.length > 0 && (
                <div className="flex px-4 items-center space-x-2 mt-2">
                  <p className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                    {messages.length}{" "}
                    {messages.length === 1 ? "reply" : "replies"}
                  </p>
                  <div className="flex-1 border-b border-gray-300 dark:border-gray-700" />
                </div>
              )}
            </div>

            {/* Scrollable messages */}
            <div className="space-y-4">
              {messages?.map((msg, index) => (
                <div
                  key={msg.id || index}
                  className="flex px-4 py-1 group dark:hover:bg-[#484b4f1a] hover:bg-[#F8F8F8] items-start gap-2 relative"
                >
                  <img
                    className="rounded-lg cursor-pointer"
                    width={36}
                    height={36}
                    src={msg?.senderDisplay?.avatar || ProfileImg}
                    alt="avatar"
                  />
                  <div className="relative group w-full">
                    <div className="flex items-center gap-1">
                      <div className="text-[#1D1C1D] flex items-baseline gap-1 leading-[100%] text-sm dark:!text-[#CBCCCD] font-bold cursor-pointer capitalize">
                        {msg?.senderDisplay?.name || "unknown user"}
                      </div>
                      <span className="text-[#616061] dark:text-[#A1A1A3] text-[10px] font-normal leading-[100%]">
                        {formatMessageDate(msg?.createdAt)} at{" "}
                        {convertTo12HourTime(msg?.createdAt)}
                      </span>
                      {msg.isEdited && (
                        <span className="ml-1 text-[10px] text-gray-400 dark:text-gray-500">
                          (edited)
                        </span>
                      )}
                    </div>
                    {editingMessageId === msg.id ? (
                      <MessageEditBox
                        initialText={editedText}
                        onSave={saveEdit}
                        onCancel={cancelEdit}
                        attachments={editAttachments}
                        setAttachments={setEditAttachments}
                      />
                    ) : (
                      <>
                        <p className="text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal break-all mt-1">
                          {msg?.text}
                        </p>
                        {msg?.attachments?.url && (
                          <div className="mt-2">
                            {msg.attachments.type?.startsWith("image") && (
                              <img
                                src={msg.attachments.url}
                                alt={msg.attachments.filename}
                                className="max-w-xs h-auto rounded-md"
                              />
                            )}
                            {msg.attachments.type?.startsWith("video") && (
                              <video
                                controls
                                src={msg.attachments.url}
                                className="max-w-xs h-auto rounded-md"
                              />
                            )}
                            {msg.attachments.type?.startsWith("audio") && (
                              <audio
                                controls
                                src={msg.attachments.url}
                                className="w-full"
                              />
                            )}
                            {!["image", "video", "audio"].some((type) =>
                              msg.attachments.type?.startsWith(type)
                            ) && (
                              <a
                                href={msg.attachments.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-500 hover:underline"
                              >
                                {msg.attachments.filename} (
                                {formatFileSize(msg.attachments.size)})
                              </a>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Display Reactions */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {msg.reactions.map((reaction, reactionIndex) => (
                          <button
                            key={reactionIndex}
                            onClick={() => {
                              setMessageToReactTo(msg);
                              handleAddReaction(reaction.emoji);
                            }}
                            className={`px-1 py-0.5 rounded-full flex items-center gap-0.5 text-sm border
                                ${
                                  reaction.userIds.includes(
                                    workspaceProfileInfo._id
                                  )
                                    ? "bg-blue-500 border-blue-500 text-white dark:bg-[#1D3C5C] dark:border-[#1D3C5C] dark:text-gray-200"
                                    : "bg-gray-100 border-gray-300 text-gray-700 hover:bg-gray-200 dark:bg-[#2F3235] dark:border-[#3E4044] dark:text-gray-300 dark:hover:bg-[#3E4044]"
                                }`}
                          >
                            <span>{reaction.emoji}</span>
                            <span className="font-medium">
                              {reaction.count}
                            </span>
                          </button>
                        ))}
                        {/* NEW: Add Reaction button if reactions exist */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setShowEmojiPicker(!showEmojiPicker);
                            setMessageToReactTo(msg);
                          }}
                          className="px-2 py-1 rounded-full border border-gray-300 bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-[#2F3235] dark:border-[#3E4044] dark:text-gray-300 dark:hover:bg-[#3E4044]"
                        >
                          <SmilePlus
                            size={14}
                            className="text-gray-500 dark:text-gray-400"
                          />
                        </button>
                      </div>
                    )}
                  </div>
                  <div
                    className={`ml-auto absolute bg-white right-3 -top-3 px-2 py-1 border rounded-lg opacity-0 group-hover:opacity-100 sm:flex items-center gap-2 transition-opacity z-10 dark:bg-[#232325]`}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowEmojiPicker(!showEmojiPicker);
                        setMessageToReactTo(msg);
                      }}
                      className="p-1 text-gray-500 duration-300 rounded cursor-pointer hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                    >
                      <SmilePlus size={16} />
                    </button>
                    <button className="p-1 text-gray-500 duration-300 rounded cursor-pointer hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700">
                      <BookmarkPlus size={16} />
                    </button>
                    {workspaceProfileInfo?._id === msg?.senderId && (
                      <>
                        <button
                          onClick={() => handleEditClick(msg)}
                          className="p-1 text-gray-500 duration-300 rounded cursor-pointer hover:text-blue-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => handleDeleteClick(msg)}
                          className="p-1 text-gray-500 duration-300 rounded cursor-pointer hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700"
                        >
                          <Trash2 size={16} />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </div>

          {/* Input */}
          <div
            className={`${
              threadsMessageCss && "!pb-2"
            } p-4 border-t dark:border-[#2c2c2c] shrink-0 pb-5 relative`}
          >
            <EnhancedInputBox
              setNewMessage={setNewMessage}
              newMessage={newMessage}
              senderTo={"threads"}
              attachments={attachments}
              setAttachments={setAttachments}
              threadsMessages={threadsMessages}
              onSendMessage={handleSendMessage}
            />
            {showEmojiPicker && messageToReactTo && (
              <EmojiPicker
                onSelectEmoji={handleAddReaction}
                onClose={() => {
                  setShowEmojiPicker(false);
                  setMessageToReactTo(null);
                }}
              />
            )}
          </div>
        </div>
      </div>
      {/* Delete Confirmation Modal (Unchanged) */}
      {showDeleteModal && (
        <div
          className="!fixed top-0 left-0 p-6 w-full h-screen z-[90] flex items-center justify-center"
          aria-modal="true"
          role="dialog"
          onClick={(e) => e.stopPropagation()}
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
                    src={messageToDelete?.senderDisplay?.avatar ?? ProfileImg}
                    width={24}
                    height={24}
                    alt="profile image"
                  />
                  <div>
                    <h2 className="font-bold text-dark-900 leading-[100%] dark:text-[#d1d2d3]">
                      {messageToDelete?.senderDisplay?.name}{" "}
                      <span className="font-normal text-xs dark:text-[#d1d2d3] text-[#616061]">
                        {formatTimestamp(messageToDelete?.createdAt)}
                      </span>
                    </h2>
                    <p className="text-dark-900 break-all max-md:hidden mt-1 text-[15px] leading-[133%] dark:text-[#d1d2d3]">
                      {messageToDelete?.text?.length > 100
                        ? messageToDelete?.text.substring(0, 100) + "..."
                        : messageToDelete?.text}
                    </p>
                  </div>
                </div>
                <p className="text-dark-900 md:hidden mt-1 text-[15px] leading-[133%] dark:text-[#d1d2d3]">
                  {messageToDelete?.text?.length > 100
                    ? messageToDelete?.text.substring(0, 100) + "..."
                    : messageToDelete?.text}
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
                  onDeleteMessage(messageToDelete);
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

export default ThreadsMessage;
