import { useEffect, useCallback } from "react";
import { useDispatch } from "react-redux";
import { getSocket, onEmitSocket } from "./socket";
import {
  addDmNewReaction,
  addNewMessage,
  deletedMessage,
  fetchMessagesSuccess,
  increasedDmThreadCount,
  removeDmNewReaction,
  updatedMessage,
} from "../../store/messages/oldMessagesSlice";
import {
  fetchTypingStatus,
  fetchTypingStatusForChannel,
} from "../../store/messages/typingStatusSlice";
import { SOCKET_EVENTS } from "../config";
import {
  addChannelNewMessage,
  addChannelNewReaction,
  deletedChannelMessage,
  fetchChannelMessagesSuccess,
  increasedThreadCount,
  removeChannelNewReaction,
  updatedChannelMessage,
} from "../../store/messages/channelMessagesSlice";
import {
  alreadyInDm,
  fetchChannelUnreadCount,
  fetchDmReadReceipt,
  fetchDmUnreadCount,
  setNewDm,
} from "../../store/messages/unReadCounterSlice";
import { notificationService } from "../Notification/notification";
import { navigateTo } from "../../utilis/navigationRef";
import { showNotification } from "../Notification/notificationToast";
import { fetchChannelSuccess } from "../../store/channels/channelSlice";
import { addThreadNewMessage } from "../../store/thread/slice";

export const useSocketReceiverEvents = ({
  dmId,
  channelData,
  workspaceProfileInfo,
  isinDm,
  dms,
  channels,
}) => {
  const dispatch = useDispatch();
  const socket = getSocket();

  // DM Handler
  //DONE
  const handleNewDirectMessage = useCallback(
    (data) => {
      // Always update the new DM message state
      if (data?.dmId && data?.message) {
        dispatch(
          setNewDm({
            dmId: data.dmId,
            message: {
              ...data.message,
              createdAt: new Date().toISOString(),
              isNew: true,
            },
          })
        );
      }

      // If we're in the current DM conversation, also add to messages
      if (dmId === data?.dmId) {
        dispatch(addNewMessage(data?.message));
      }

      if (
        !document.hasFocus() &&
        workspaceProfileInfo?._id !== data?.message?.senderId &&
        dms &&
        dms.length > 0
      ) {
        const singleDm = dms.find((d) => d?._id === data?.dmId);
        const singleUser =
          singleDm &&
          singleDm?.participants.find(
            (p) => p?.userId !== workspaceProfileInfo?.userId
          );
        const dataE = {
          userId: workspaceProfileInfo?.userId,
          dmId: singleDm?._id,
        };
        notificationService
          .pushNotification({
            title: `New message from ${data?.message?.senderDisplay.name}`,
            // body: data?.message?.text,
            body: "You have a new message",
            logo: data?.message?.senderDisplay?.avatar,
            onClick: () => {
              window.focus();
              dispatch(alreadyInDm(singleDm));

              onEmitSocket({
                event: SOCKET_EVENTS.EMITTER.DM_OPEN,
                data: dataE,
              });
              navigateTo(`/home/dm/${singleUser?.userDisplay?.name}`, {
                dmData: { dm: singleUser, p: singleDm },
              });
            },
          })
          .catch((error) => {
            console.error("Failed to show notification:", error);
            // Fallback to toast notification
            showNotification.info(
              `New message from ${data?.message?.senderDisplay.name}`
            );
          });
      }
    },
    [
      dmId,
      workspaceProfileInfo?._id,
      workspaceProfileInfo?.userId,
      dms,
      dispatch,
    ]
  );

  //DONE
  const handleMessageError = useCallback((error) => {
    console.error("message error:", error);
    // toast.error("Failed to send message");
  }, []);

  //DONE
  const handleOldMessages = useCallback(
    (data) => {
      // console.log("isHistory---", data);
      dispatch(fetchMessagesSuccess(data));
    },
    [dispatch]
  );

  const handleDmReadReceipt = useCallback(
    (data) => {
      dispatch(fetchDmReadReceipt(data));
    },
    [dispatch]
  );

  // Testing reaming
  const handleDmReadCount = useCallback(
    (data) => {
      // if (isinDm && isinDm?._id === data?.dmId) {
      //   console.log("Unread count isinDm:", isinDm);
      //   dispatch(
      //     fetchDmUnreadCount({
      //       dmId: data?.dmId,
      //       unreadCount: 0,
      //       senderId: data?.senderId,
      //     })
      //   );
      // } else {
      // if (dms) {
      dispatch(fetchDmUnreadCount(data));
      // console.log(data);
      // // }
      // console.log("Unread count set:", data);
      // }
    },
    [dispatch, dms]
  );

  const handleDmUnreadCountReset = useCallback((data) => {
    console.log("Unread count reset:", data);
  }, []);

  //DONE BOTH
  // Common Handler for channel and DM
  const handleMessageSent = useCallback(
    (data) => {
      if (dmId && data && dmId === data?.dmId) {
        dispatch(addNewMessage(data?.message));
      } else if (channelData && channelData?._id === data?.channelId) {
        dispatch(addChannelNewMessage(data));
      }
    },
    [dispatch, dmId, channelData]
  );

  //DONE
  // Typing Handler
  const handleUserTyping = useCallback(
    (data) => {
      if (dmId && dmId === data?.dmId) {
        dispatch(fetchTypingStatus(data));
      } else {
        dispatch(fetchTypingStatus(data));
      }
    },
    [dispatch, dmId]
  );

  //DONE
  const handleChannelUserTyping = useCallback(
    (data) => {
      if (channelData && channelData?._id === data?.channelId) {
        dispatch(fetchTypingStatusForChannel(data));
      }
    },
    [dispatch, channelData]
  );

  // Channel Handler
  //DONE
  const handleChannelJoined = useCallback(
    async (data) => {
      console.log("Channel joined Successfully ✅");
      if (data && channelData && channelData?._id === data?.channelId) {
        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.FETCH_CHANNEL_MESSAGES,
          data: { channelId: channelData._id },
        });
      }
    },
    [channelData]
  );

  //DONE
  const handleChannelError = useCallback((error) => {
    console.error("Channel error:", error);
    // toast.error("Failed to send message");
  }, []);

  //DONE
  const handleNewChannelMessage = useCallback(
    (data) => {
      if (
        channelData?._id === data?.channelId &&
        workspaceProfileInfo?._id !== data?.senderId
      ) {
        dispatch(addChannelNewMessage(data));
      }

      if (
        !document.hasFocus() &&
        workspaceProfileInfo?._id !== data?.senderId &&
        channels &&
        channels.length > 0
      ) {
        const singleChannelData = channels.find(
          (ch) => ch?._id === data?.channelId
        );
        console.log(data);
        notificationService
          .pushNotification({
            title: `New message from ${data.senderDisplay.name}`,
            // body: data.text,
            body: "You have a new message",
            logo: data?.senderDisplay?.avatar,
            onClick: () => {
              window.focus();
              dispatch(fetchChannelSuccess(singleChannelData));
              const cwIds = {
                channelId: singleChannelData?._id,
                workspaceId: singleChannelData?.workspaceId,
              };
              navigateTo(`/home/channel/${singleChannelData?.name}`, { cwIds });
            },
          })
          .catch((error) => {
            console.error("Failed to show notification:", error);
            // Fallback to toast notification
            showNotification.info(
              `New message from ${data.senderDisplay.name}`
            );
          });
      }
    },
    [dispatch, channelData, workspaceProfileInfo, channels]
  );

  //DONE
  const handleOldChannelMessages = useCallback(
    (data) => {
      // console.log("handleOldChannelMessages", data);
      dispatch(fetchChannelMessagesSuccess(data));
    },
    [dispatch]
  );

  //DONE
  const handleChannelUnreadCount = useCallback(
    (data) => {
      dispatch(fetchChannelUnreadCount(data));
    },
    [dispatch, channels]
  );

  const handleChannelUnreadCountReset = useCallback((data) => {
    console.log("Old channel messages:", data);
  }, []);

  // Message Management Handler
  //DONE BOTH
  const handleMessageUpdated = useCallback(
    (data) => {
      if (dmId && dmId === data?.message?.dmConversationId) {
        dispatch(updatedMessage(data));
      } else if (channelData && channelData?._id === data?.message?.channelId) {
        dispatch(updatedChannelMessage(data));
      }
    },
    [dispatch, channelData, dmId]
  );

  //DONE BOTH
  const handleMessageDeleted = useCallback(
    (data) => {
      if (dmId && dmId === data?.dmId) {
        dispatch(deletedMessage(data));
      } else if (channelData && channelData?._id === data?.channelId) {
        dispatch(deletedChannelMessage(data));
      }
    },
    [dispatch, channelData, dmId]
  );

  // Reactions Handler
  const handleReactionAdded = useCallback(
    (data) => {
      if (data?.channelId) {
        dispatch(
          addChannelNewReaction({
            reactionData: data,
          })
        );
      } else {
        dispatch(addDmNewReaction({ reactionData: data }));
      }
    },
    [dispatch]
  );

  const handleReactionRemoved = useCallback(
    (data) => {
      if (data?.channelId) {
        dispatch(removeChannelNewReaction({ reactionData: data }));
      } else {
        dispatch(removeDmNewReaction({ reactionData: data }));
      }
    },
    [dispatch]
  );

  const handleThreadReplySent = useCallback(
    (data) => {
      if (!data || !data?.message?._id) return;
      dispatch(addThreadNewMessage(data));
      dispatch(increasedThreadCount(data));
      dispatch(increasedDmThreadCount(data));
    },
    [dispatch]
  );

  useEffect(() => {
    if (!socket?.connected) {
      console.warn("Socket not connected");
      return;
    }

    // Define all event mappings
    const events = {
      // DM Events
      [SOCKET_EVENTS.RECEIVER.NEW_DIRECT_MESSAGE]: handleNewDirectMessage, //DONE
      [SOCKET_EVENTS.RECEIVER.MESSAGE_ERROR]: handleMessageError, //DONE
      [SOCKET_EVENTS.RECEIVER.OLD_MESSAGES]: handleOldMessages, //DONE
      [SOCKET_EVENTS.RECEIVER.DM_READ_RECEIPT]: handleDmReadReceipt, //DONE
      [SOCKET_EVENTS.RECEIVER.DM_UNREAD_COUNT]: handleDmReadCount, // DONE
      [SOCKET_EVENTS.RECEIVER.DM_UNREAD_COUNT_RESET]: handleDmUnreadCountReset,
      // Common Event for channel and DM
      [SOCKET_EVENTS.RECEIVER.MESSAGE_SENT]: handleMessageSent, //DONE BOTH
      // Typing Events
      [SOCKET_EVENTS.RECEIVER.USER_TYPING]: handleUserTyping, //DONE
      [SOCKET_EVENTS.RECEIVER.CHANNEL_USER_TYPING]: handleChannelUserTyping, //DONE
      // Channel Events
      [SOCKET_EVENTS.RECEIVER.CHANNEL_JOINED]: handleChannelJoined, //DONE
      [SOCKET_EVENTS.RECEIVER.CHANNEL_ERROR]: handleChannelError, //DONE
      [SOCKET_EVENTS.RECEIVER.NEW_CHANNEL_MESSAGE]: handleNewChannelMessage, //DONE
      [SOCKET_EVENTS.RECEIVER.OLD_CHANNEL_MESSAGES]: handleOldChannelMessages, //DONE
      [SOCKET_EVENTS.RECEIVER.CHANNEL_UNREAD_COUNT]: handleChannelUnreadCount, //DONE
      [SOCKET_EVENTS.RECEIVER.UNREAD_COUNT_RESET]:
        handleChannelUnreadCountReset, // DONE
      // Message Management
      [SOCKET_EVENTS.RECEIVER.MESSAGE_UPDATED]: handleMessageUpdated, //DONE BOTH
      [SOCKET_EVENTS.RECEIVER.MESSAGE_DELETED]: handleMessageDeleted, //DONE BOTH
      // Reactions
      [SOCKET_EVENTS.RECEIVER.REACTION_ADDED]: handleReactionAdded, //DONE
      [SOCKET_EVENTS.RECEIVER.REACTION_REMOVED]: handleReactionRemoved, //DONE
      // Threads
      [SOCKET_EVENTS.RECEIVER.NEW_THREAD_REPLY]: handleThreadReplySent,
    };

    // Attach event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        Object.entries(events).forEach(([event, handler]) => {
          socket.off(event, handler);
        });
      }
    };
  }, [
    socket,
    dmId,
    channelData,
    workspaceProfileInfo,
    isinDm,
    dms,
    handleNewDirectMessage,
    handleMessageSent,
    handleMessageError,
    handleOldMessages,
    handleDmUnreadCountReset,
    handleUserTyping,
    handleChannelJoined,
    handleChannelError,
    handleNewChannelMessage,
    handleOldChannelMessages,
    handleMessageUpdated,
    handleMessageDeleted,
    handleReactionAdded,
    handleReactionRemoved,
    handleChannelUnreadCountReset,
    handleChannelUserTyping,
    handleDmReadCount,
    handleChannelUnreadCount,
    handleDmReadReceipt,
    handleThreadReplySent,
  ]);
};
