import { useEffect, useState, useRef, useMemo } from "react";
import { FaHeadphones, FaLock, FaPlus } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { BsClockHistory, BsThreeDotsVertical } from "react-icons/bs";
import InputBox from "../common/InputBox";
import ProfileImg from "../../assets/images/png/profile.png";
import OwnerImg from "../../assets/images/png/owner.png";
import EmployImgOne from "../../assets/images/png/profile-employ-one.jpg";
import EmployImgTwo from "../../assets/images/png/profile-employ-two.jpg";
import { ArrowLeft, ChevronDown, Headphones, Link, Play } from "lucide-react";
import SlackChatImg from "../../assets/images/png/slack-chat.png";
import { useDispatch, useSelector } from "react-redux";
import {
  clearFetchMembers,
  getAllChannelsMembers,
} from "../../store/channels/channelMembersSlice";
import EditChannelSettings from "../modals/EditChannelSettings";
import {
  fetchAllChannelMembers,
  fetchAllHuddleChannelMembers,
} from "../../store/channels/actions";
import { getChannel } from "../../store/channels/channelSlice";
import MemberProfile from "../modals/MemberProfile";
import ChannelSkeleton from "../common/Skeletons/ChannelSkeleton";
import { profile } from "../../store/profile/slice";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { allDms } from "../../store/messages/dmsSlice";
import DirectMessagesDotsModal from "../modals/ChannelMessagesDotsModal";
import ImagesSkeleton from "../common/Skeletons/ImagesSkeleton";
import SpecificDateSelector from "../modals/SpecificDateSelector";
import MessageDisplay from "../common/MessageDisplay";
import { onEmitSocket } from "../../service/Sockets/socket";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { useSocketReceiverEvents } from "../../service/Sockets/useSocketReceiverEvents";
import { userRegisterToSocket } from "../../store/auth/socketUserRegisterSlice";
import {
  getBase64,
  getImageDimensions,
  getMediaDuration,
  getVideoDetails,
} from "../../utilis/mediaDetails";
import { typingStatus } from "../../store/messages/typingStatusSlice";
import {
  channelMessages,
  fetchChannelMessagesFailure,
  fetchChannelMessagesStart,
  startLoadingHistory,
} from "../../store/messages/channelMessagesSlice";
import ChatLoader from "../common/Loader/ChatLoader";
import { formatMessageDate } from "../../utilis/dateFormatted";
import DateDivider from "../common/DateDivider";
// import { user } from "../../store/auth/slice";
import {
  fetchChannelUnreadCount,
  unReadCounter,
} from "../../store/messages/unReadCounterSlice";
import ChannelInfoCard from "../common/ChannelInfoCard";
import MessageGroup from "../common/MessageGroup";
import { navigateTo } from "../../utilis/navigationRef";
import { userProfile } from "../../store/workspaceProfile/userProfileSlice";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { getLocalStorageItem } from "../../utilis/localStorage";
import ProfileDropdown from "./ProfileDropdown";
import EnhancedInputBox from "../common/InputBox";
import Threads from "./Threads";
import ThreadsMessage from "../modals/ThreadsMessage";
import JumpToDateCalendar from "../modals/JumpToDateCalendar";
import HuddleModal from "../modals/HuddleModal";
import { openHuddle } from "../../store/huddle/huddleSlice";
import { wsMembers } from "../../store/workspace/workspaceMembersSlice";
import { mediaUplods } from "../../store/Recording/actions";
import { startHuddle } from "../../store/huddle/actions";
import { emit, onEmitHuddleSocket } from "../../service/Huddle/huddleSocket";
// import { huddleStarted } from "../../store/huddle/joinHuddleSlice";
import { user } from "../../store/auth/slice";
import {
  fetchHuddleParticipantMembersSuccess,
  startFetchHuddleParticipantMembers,
} from "../../store/huddle/participantMembersSlice";
import {
  addHuddleSession,
  addPreParticipants,
  huddleStarted,
  startPreLoader,
  stopPreLoader,
} from "../../store/huddle/liveHuddleSlice";
import { showNotification } from "../../service/Notification/notificationToast";

const ChannelPage = () => {
  const [newMessage, setNewMessage] = useState("");
  const [threadsMessage, setThreadsMessage] = useState();
  const [channelDelete, setChannelDelete] = useState(false);
  const dispatch = useDispatch();
  const { members, loading: mebLoading } = useSelector(getAllChannelsMembers);
  const { channel: channelData } = useSelector(getChannel);
  const messagesEndRef = useRef(null);
  const [attachments, setAttachments] = useState([]);
  const [editSetting, setEditSetting] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(null);
  const { loading: pLoading } = useSelector(profile);
  const { loading: allLoading } = useSelector(getAllWorkspaces);
  const { loading: wpLoading, workspaceProfileInfo } =
    useSelector(workspaceProfile);
  const { loading: mcLoading } = useSelector(myChannels);
  const { loading: adLoading } = useSelector(allDms);
  const [chooseSpecificDate, setChooseSpecificDate] = useState(null);
  const { isUserToSocket } = useSelector(userRegisterToSocket);
  const { messagesData, messageLoading, loadingHistory } =
    useSelector(channelMessages);
  const { userInfo } = useSelector(user);
  const { channelUnreadCount } = useSelector(unReadCounter);
  const { userProfileInfo } = useSelector(userProfile);
  const [specificDate, setSpecificDate] = useState(null);
  const dateRefs = useRef({});
  const [newChannelMsgs, setNewChannelMsgs] = useState(true);
  const [isFetching, setIsFetching] = useState(false);
  const chatContainerRef = useRef(null);
  const [jumpSpecificDate, setJumpSpecificDate] = useState(false);
  const [selectedThreadsMsg, setSelectedThreadsMsg] = useState("");

  // Add state for tracking reaction updates - NO SCROLL FUNCTIONALITY
  const [isUpdatingReactions, setIsUpdatingReactions] = useState(false);
  const { isRemoved } = useSelector(wsMembers);

  const isLoading =
    pLoading || allLoading || wpLoading || mcLoading || adLoading;

  const [initialEditTab, setInitialEditTab] = useState("about");
  const [messages, setMessages] = useState([]);
  const { typingStatusChannelInfo } = useSelector(typingStatus);

  const typingMember = useMemo(() => {
    return (
      members?.members?.find(
        (mem) =>
          mem?.userId &&
          typingStatusChannelInfo?.typingUsers?.includes(mem.userId)
      ) || null
    );
  }, [members?.members, typingStatusChannelInfo?.typingUsers]);

  useSocketReceiverEvents({
    channelData: channelData,
    workspaceProfileInfo: workspaceProfileInfo,
  });

  // Scroll position preservation utility function
  const preserveScrollPosition = () => {
    const container = chatContainerRef.current;
    if (container) {
      const scrollTop = container.scrollTop;
      const scrollHeight = container.scrollHeight;
      const clientHeight = container.clientHeight;

      return () => {
        requestAnimationFrame(() => {
          // Only restore if we're not at the bottom (to allow new messages to scroll)
          const isAtBottom = scrollTop + clientHeight >= scrollHeight - 50;
          if (!isAtBottom && container.scrollTop !== scrollTop) {
            container.scrollTop = scrollTop;
          }
        });
      };
    }
    return () => {};
  };

  // Updated handleSendMessage function for ChannelPage component
  // Replace the existing handleSendMessage function with this enhanced version

  const handleSendMessage = async (messageData) => {
    try {
      // Create a dummy message ID
      const messageId = `msg_${Date.now()}_${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Create a new message object
      const newMessageObj = {
        _id: messageId,
        channelId: channelData?._id,
        text: messageData?.text || "",
        senderId: workspaceProfileInfo?._id,
        senderDisplay: workspaceProfileInfo?.userDisplay,
        attachments: [],
        reactions: [],
        blocks: [],
        richText: [],
        isEdited: false,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // If there are link previews, add them to the message
      if (messageData.linkPreviews && messageData.linkPreviews.length > 0) {
        newMessageObj.linkPreviews = [...messageData.linkPreviews];
      }

      // Handle attachments - DUMMY MODE ONLY FOR RECORDED FILES
      if (messageData.attachments && messageData.attachments.length > 0) {
        console.log("Processing attachments:", messageData.attachments);

        // Check if we have any recorded files
        const hasRecordedFiles = messageData.attachments.some(
          (att) => att.isRecorded
        );

        if (hasRecordedFiles) {
          console.log("🎙️ DUMMY MODE: Processing recorded files");

          // Process only recorded files in dummy mode
          // const processedAttachments = messageData.attachments
          //   .map(async (attachment) => {
          //     if (attachment.isRecorded) {
          //       console.log(`📹 Dummy recorded file: ${attachment.name}`);
          //       let base64Data = "";
          //       if (attachment.file) {
          //         base64Data = await getBase64(attachment.file);
          //       }
          //       const response = await mediaUplods({
          //         fileName: attachment.name,
          //         fileType: attachment.type,
          //         fileData: base64Data,
          //       });

          //       console.log("response------->", response);
          //       if (response?.success) {
          //         return {
          //           filename: response.filename,
          //           type: response.type,
          //           extension:
          //             attachment.name?.split(".").pop()?.toLowerCase() ||
          //             "webm",
          //           url: response.url, // Use preview URL for dummy playback
          //           size: response.size,
          //           duration:
          //             attachment.duration || attachment.recordingDuration,
          //           isRecorded: true,
          //           recordedAt: attachment.recordedAt,
          //           // Add video dimensions for recorded video
          //           ...(attachment.isVideo && {
          //             width: 1280,
          //             height: 720,
          //           }),
          //         };
          //       }
          //     }
          //     return null; // Skip non-recorded files in dummy mode
          //   })
          //   .filter(Boolean);

          const processedAttachments = await Promise.all(
            messageData.attachments.map(async (attachment) => {
              if (attachment.isRecorded) {
                console.log(`📹 Dummy recorded file: ${attachment.name}`);
                let base64Data;
                if (attachment.file) {
                  if (attachment?.isVideo) {
                    const base64DataUrl = await getBase64(attachment.file);
                    const base64Prefix = `data:${attachment.type};base64,`;
                    base64Data = base64DataUrl.startsWith(base64Prefix)
                      ? base64DataUrl.substring(base64Prefix.length)
                      : base64DataUrl;
                  } else {
                    const base64DataUrl = await getBase64(attachment.file);
                    base64Data = base64DataUrl.split(",")[1];
                  }
                }
                const response = await mediaUplods({
                  fileName: attachment.name,
                  fileType: attachment.type,
                  fileData: base64Data,
                });

                if (response?.success) {
                  return {
                    filename: response.filename,
                    // type: response.type,
                    type: attachment.isVideo ? "video" : "audio",
                    extension:
                      attachment.name?.split(".").pop()?.toLowerCase() ||
                      "webm",
                    url: response.url, // Use preview URL for dummy playback
                    size: response.size,
                    duration:
                      attachment.duration || attachment.recordingDuration,
                    isRecorded: true,
                    recordedAt: attachment.recordedAt,
                    ...(attachment.isVideo && {
                      width: 1280,
                      height: 720,
                    }),
                  };
                }
              }
              return null; // Skip non-recorded files in dummy mode
            })
          );

          // Remove nulls
          const filteredAttachments = processedAttachments.filter(Boolean);

          // Set attachments
          if (filteredAttachments.length === 1) {
            newMessageObj.attachments = filteredAttachments[0];
          } else if (filteredAttachments.length > 1) {
            newMessageObj.attachments = filteredAttachments;
          }

          console.log(
            "✅ Dummy recorded files processed:",
            filteredAttachments
          );

          // // Set attachments
          // if (processedAttachments.length === 1) {
          //   newMessageObj.attachments = processedAttachments[0];
          // } else if (processedAttachments.length > 1) {
          //   newMessageObj.attachments = processedAttachments;
          // }

          // console.log(
          //   "✅ Dummy recorded files processed:",
          //   filteredAttachments
          // );
        } else {
          // For non-recorded files, use the original logic
          console.log("📁 Regular files - using original logic");

          // Your original file processing logic here
          const firstAttachment = messageData.attachments[0];
          let fileType;
          let details = {};
          let base64Datas;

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
              .toLowerCase();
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

          if (firstAttachment.file) {
            const base64DataUrl = await getBase64(firstAttachment.file);
            base64Datas = base64DataUrl.split(",")[1];
          }
          const response = await mediaUplods({
            fileName: firstAttachment.name,
            fileType: fileType,
            fileData: base64Datas,
          });
          if (response?.success) {
            newMessageObj.attachments = {
              filename: response.filename,
              type: fileType,
              extension: firstAttachment.name?.split(".").pop().toLowerCase(),
              url: response.url || "#",
              size: response.size,
              duration: details?.duration,
              width: details?.dimensions?.width,
              height: details?.dimensions?.height,
            };
          }
        }
      }


      // console.log(newMessageObj)

      // const res = await mediaUplods({});

      // Add to local messages for immediate display
      setMessages([...messages, newMessageObj]);

      // Only send via socket if it's NOT a recorded file (for regular files)
      // const hasRecordedFiles = messageData.attachments?.some(att => att.isRecorded);

      // if (!hasRecordedFiles) {
      // Send regular messages via socket as before
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.CHANNEL_MESSAGE,
        data: newMessageObj,
      });
      //   console.log('📤 Regular message sent via socket');
      // } else {
      //   console.log('🎬 Recorded file message added to chat (DUMMY MODE - no socket)');
      // }

      // Clear input
      setNewMessage("");
      setAttachments([]);
    } catch (error) {
      console.error("Error sending message:", error);
      alert("Failed to send message. Please try again.");
    }
  };

  // Optional: Add a dummy recorded message to test the UI
  // You can call this in useEffect to see how recorded files look
  // const addDummyRecordedMessage = () => {
  //   const dummyRecordedAudio = {
  //     _id: "dummy_audio_" + Date.now(),
  //     channelId: channelData?._id,
  //     text: "Check out this voice message! 🎤",
  //     senderId: "dummy_user",
  //     senderDisplay: {
  //       name: "Demo User",
  //       avatar: "https://via.placeholder.com/36/ef4444/white?text=DU",
  //     },
  //     attachments: {
  //       filename: "voice-message-demo.webm",
  //       type: "audio",
  //       extension: "webm",
  //       url: "data:audio/webm;base64,", // Empty for demo
  //       size: 1234567,
  //       duration: 32,
  //       isRecorded: true,
  //       recordedAt: new Date().toISOString(),
  //     },
  //     reactions: [],
  //     isEdited: false,
  //     createdAt: new Date(),
  //     updatedAt: new Date(),
  //   };

  //   const dummyRecordedVideo = {
  //     _id: "dummy_video_" + Date.now() + 1,
  //     channelId: channelData?._id,
  //     text: "Here's a quick video update! 📹",
  //     senderId: "dummy_user_2",
  //     senderDisplay: {
  //       name: "Video Demo",
  //       avatar: "https://via.placeholder.com/36/3b82f6/white?text=VD",
  //     },
  //     attachments: {
  //       filename: "quick-update-demo.webm",
  //       type: "video",
  //       extension: "webm",
  //       url: "data:video/webm;base64,", // Empty for demo
  //       size: 5678901,
  //       duration: 45,
  //       width: 1280,
  //       height: 720,
  //       isRecorded: true,
  //       recordedAt: new Date().toISOString(),
  //     },
  //     reactions: [],
  //     isEdited: false,
  //     createdAt: new Date(),
  //     updatedAt: new Date(),
  //   };

  //   // Add dummy messages to see the UI
  //   setMessages((prev) => [...prev, dummyRecordedAudio, dummyRecordedVideo]);
  // };

  const onDeleteMessage = async (message) => {
    await onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.DELETE_MESSAGE,
      data: { messageId: message?._id },
    });
    const newMessages = messages.filter((m) => m._id !== message?._id);
    setMessages(newMessages);
  };

  const onEditMessage = async (message, editText) => {
    const data = {
      messageId: message?._id,
      text: editText,
      // richText: RichTextBlock[],
      // blocks: ContentBlock[],
      // updatedAttachments: Attachment[]
    };

    await onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.UPDATE_MESSAGE,
      data: data,
    });

    const updatedMessages = messages.map((msg) =>
      msg._id === message?._id
        ? {
            ...msg,
            text: editText,
            isEdited: true,
            updatedAt: new Date(),
          }
        : msg
    );

    setMessages(updatedMessages);
  };

  // Enhanced reaction handling with scroll preservation - NO SCROLL FUNCTIONALITY
  const handleAddReaction = (messageId, emoji = "👍") => {
    setIsUpdatingReactions(true);
    const restoreScroll = preserveScrollPosition();

    setMessages((prevMessages) =>
      prevMessages.map((message) => {
        if (message._id === messageId) {
          const currentUserId = workspaceProfileInfo?._id;
          const emojiExits = message.reactions?.find(
            (r) => r.emoji === emoji && r.userId === currentUserId
          );
          if (emojiExits) {
            return {
              ...message,
              reactions: message.reactions.filter(
                (r) => !(r.emoji === emoji && r.userId === currentUserId)
              ),
            };
          }
          return {
            ...message,
            reactions: [
              ...(message.reactions || []),
              {
                emoji,
                createdAt: new Date().toISOString(),
                userId: workspaceProfileInfo?._id,
              },
            ],
          };
        }
        return message;
      })
    );

    // If the emoji already exists, we remove it instead of adding it again
    const isEmojiExists = messages.some(
      (message) =>
        message._id === messageId &&
        message.reactions?.some(
          (r) => r.emoji === emoji && r.userId === workspaceProfileInfo?._id
        )
    );

    if (isEmojiExists) {
      // Emit socket event for removing reaction
      onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.REMOVE_REACTION,
        data: {
          messageId,
          emoji,
          userId: workspaceProfileInfo?._id,
          channelId: channelData?._id,
        },
      });
    } else {
      // Emit socket event for adding reaction
      onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.ADD_REACTION,
        data: {
          messageId,
          emoji,
          userId: workspaceProfileInfo?._id,
          channelId: channelData?._id,
          userDisplay: workspaceProfileInfo?.userDisplay,
        },
      });
    }

    // Restore scroll position after a brief delay
    setTimeout(() => {
      restoreScroll();
      setIsUpdatingReactions(false);
    }, 0);
  };

  // Enhanced remove reaction with scroll preservation - NO SCROLL FUNCTIONALITY
  const handleRemoveReaction = (messageId, emoji) => {
    setIsUpdatingReactions(true);
    const restoreScroll = preserveScrollPosition();

    setMessages((prevMessages) =>
      prevMessages.map((message) => {
        if (message._id === messageId) {
          const currentUserId = workspaceProfileInfo?._id;

          return {
            ...message,
            reactions: message.reactions?.filter(
              (r) => !(r.emoji === emoji && r.userId === currentUserId)
            ),
          };
        }
        return message;
      })
    );

    // Emit socket event for removing reaction
    onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.REMOVE_REACTION,
      data: {
        messageId,
        emoji,
        userId: workspaceProfileInfo?._id,
        channelId: channelData?._id,
      },
    });

    // Restore scroll position after a brief delay
    setTimeout(() => {
      restoreScroll();
      setIsUpdatingReactions(false);
    }, 0);
  };

  const handleHuddleStart = async () => {
    try {
      dispatch(startPreLoader());
      dispatch(huddleStarted());
      const response = await startHuddle({
        workspaceId: channelData?.workspaceId,
        channelId: channelData?._id,
      });

      if (response?.success) {
        console.log("hyddleStart--------", userInfo);
        const res = await fetchAllHuddleChannelMembers(channelData?._id);
        if (res?.success) {
          dispatch(addPreParticipants(res?.data));
          emit(SOCKET_EVENTS.EMITTER.HUDDLE_START, {
            huddleId: response?.data?._id,
            userId: workspaceProfileInfo?.userId,
            userDisplay: userInfo?.userDisplay,
            members: members?.members,
          });
          dispatch(
            addHuddleSession({
              huddleId: response?.data?._id,
              channelId: channelData?._id,
            })
          );
          dispatch(stopPreLoader());
        } else {
          showNotification.error("Error to start huddle");
          dispatch(stopPreLoader());
        }
      }
    } catch (error) {
      console.log(error);
      showNotification.error("Error to start huddle");
      dispatch(stopPreLoader());
    }
  };

  // Updated scrollToBottom function - respects reaction updates
  const scrollToBottom = () => {
    // Don't auto-scroll if we're in the middle of a reaction update
    if (!isUpdatingReactions && newChannelMsgs) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Handler functions
  const handleChannelDelete = () => {
    dispatch(clearFetchMembers());
    setChannelDelete(true);
  };

  const handleEditSetting = (initialTab = "about") => {
    setEditSetting(true);
    setInitialEditTab(initialTab);
    dispatch(clearFetchMembers());
  };

  const handleSpecificDate = (messageDate) => {
    setChooseSpecificDate(messageDate);
  };

  // Initial data loading
  useEffect(() => {
    if (channelData || isRemoved) {
      dispatch(fetchAllChannelMembers(channelData?._id));
    }
  }, [channelData, dispatch, isRemoved]);

  const onPressChannelBack = async () => {
    navigateTo(-1);
    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
    }
  };

  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const handleJumpSpecificDate = () => {
    setJumpSpecificDate(true);
    setChooseSpecificDate(null);
  };

  const handleSlectedDate = (inputDate) => {
    const today = new Date();
    const yesterday = new Date();

    yesterday.setDate(today.getDate() - 1);

    const formatDateOnly = (date) => {
      return new Date(date.getFullYear(), date.getMonth(), date.getDate());
    };

    const formattedInputDate = formatDateOnly(inputDate);
    const formattedToday = formatDateOnly(today);
    const formattedYesterday = formatDateOnly(yesterday);

    if (formattedInputDate.getTime() === formattedToday.getTime()) {
      setSpecificDate("Today");
      setJumpSpecificDate(false);
      return;
    } else if (formattedInputDate.getTime() === formattedYesterday.getTime()) {
      setSpecificDate("Yesterday");
      setJumpSpecificDate(false);
      return;
    } else {
      setSpecificDate(formatDate(inputDate));
      setJumpSpecificDate(false);
      return;
    }
  };

  // Add useEffect to handle scroll behavior during updates - NO SCROLL FUNCTIONALITY
  useEffect(() => {
    if (isUpdatingReactions && chatContainerRef.current) {
      // Temporarily disable smooth scrolling
      chatContainerRef.current.style.scrollBehavior = "auto";
      chatContainerRef.current.style.overflowAnchor = "none";

      const timer = setTimeout(() => {
        if (chatContainerRef.current) {
          chatContainerRef.current.style.scrollBehavior = "";
          chatContainerRef.current.style.overflowAnchor = "";
        }
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [isUpdatingReactions]);

  // Update existing useEffect for scrollToBottom to include isUpdatingReactions
  useEffect(() => {
    // Only scroll if there are new messages and we're not updating reactions
    if (newChannelMsgs && !isUpdatingReactions) {
      scrollToBottom();
    }
  }, [messages, newChannelMsgs, isUpdatingReactions]);

  useEffect(() => {
    const onConnectedToChannel = async () => {
      try {
        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.JOIN_CHANNEL,
          data: channelData?._id,
        });
        setNewChannelMsgs(true);
      } catch (error) {
        console.log("Failed to connect to CHANNEL:", error);
        dispatch(fetchChannelMessagesFailure("Failed to connect to Channel"));
      }
    };
    if (channelData?._id && workspaceProfileInfo && isUserToSocket) {
      dispatch(fetchChannelMessagesStart());
      onConnectedToChannel();
    }
  }, [channelData?._id, workspaceProfileInfo, isUserToSocket, dispatch]);

  useEffect(() => {
    if (channelUnreadCount?.length > 0) {
      const isUnread = channelUnreadCount?.find(
        (unread) => unread?.channelId === channelData._id
      );

      if (isUnread) {
        const unReadData = {
          channelId: isUnread?.channelId,
          unreadCount: 0,
        };
        dispatch(fetchChannelUnreadCount(unReadData));
      }
    }
  }, [channelUnreadCount, channelData, dispatch]);

  useEffect(() => {
    if (messagesData) {
      console.log("mff-------", messagesData?.messages);
      setMessages(messagesData?.messages);
    }
  }, [messagesData]);

  const scrollToDate = (date) => {
    if (dateRefs.current[date]) {
      dateRefs.current[date].scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setSpecificDate(null);
      setChooseSpecificDate(null);
    }
  };

  useEffect(() => {
    if (specificDate) {
      scrollToDate(specificDate);
    }
  }, [specificDate]);

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = async () => {
      if (!container || isFetching || !messagesData?.hasMore) return;

      if (container.scrollTop === 0) {
        setNewChannelMsgs(false);
        dispatch(startLoadingHistory());
        setIsFetching(true);

        const scrollHeightBefore = container.scrollHeight;

        const oldestMessage = messages[0];
        const before = oldestMessage?.createdAt;

        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.FETCH_CHANNEL_MESSAGES,
          data: { channelId: channelData._id, limit: 50, before: before },
        });

        requestAnimationFrame(() => {
          const scrollHeightAfter = container.scrollHeight;
          container.scrollTop = scrollHeightAfter - scrollHeightBefore;
        });

        setIsFetching(false);
      }
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, [dispatch, isFetching, messages, messagesData?.hasMore, channelData?._id]);

  return (
    <div className="flex h-full">
      <div className="max-sm:hidden">{/* <Home /> */}</div>
      {isLoading ? (
        <FullPageLoader />
      ) : (
        <>
          <div className="w-full overflow-hidden h-full md:h-[92.8vh] 2xl:2xl:h-[calc(100vh-64px)] max-md:fixed max-md:top-0 max-md:left-0 max-md:w-full max-md:z-50 !bg-white dark:!bg-[#191B1E] relative">
            {/* Header - Desktop */}
            <div className="h-[43.54px] sticky pl-4 remove-z-index pr-3 max-md:hidden border-b mb-4 flex bg-white justify-between dark:bg-[#191B1E] items-center dark:!border-[#2A282E]">
              <button
                className="text-base group font-cal-sans hover:bg-[#eae7eab3] py-[2px] cursor-pointer rounded-sm dark:hover:bg-[#2A282E] font-semibold text-black dark:text-[#CBCCCD] flex items-center gap-2 px-1"
                onClick={() => handleEditSetting("settings")}
              >
                {channelData?.type === "private" ? (
                  <FaLock className="text-black dark:text-white size-3.5" />
                ) : (
                  "# "
                )}
                {channelData?.name}
                <ChevronDown className="group-hover:opacity-100 opacity-0 duration-300 size-3.5" />
              </button>
              <div className="flex gap-3 items-center">
                <div className={`${mebLoading && "mr-8"} relative group`}>
                  <button
                    className="border h-[27px] flex justify-between items-center w-[50px] pr-1 pl-0.5
                   border-gray-200 p-0.5 rounded-md
                   bg-white dark:bg-dark-800 dark:text-white dark:hover:bg-dark-700 text-dark-900
                   hover:bg-gray-100 hover:border-gray-300 hover:shadow-sm
                   transition duration-200 ease-in-out cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
                    onClick={handleHuddleStart}
                  >
                    <div className="px-1 border-r border-gray-200">
                      <Headphones size={16} />
                    </div>
                    <ChevronDown size={16} />
                  </button>
                  <div
                    className="absolute hidden group-hover:block top-7 
                   w-max px-1 right-0 dark:bg-dark-800 bg-white rounded-lg shadow-lg py-1 z-50
                   border border-gray-200"
                    role="menu"
                  >
                    <button
                      className="flex items-center gap-2 px-2 py-2 text-sm text-[#8E8E8E]
                     hover:bg-gray-100 dark:hover:bg-dark-700 cursor-pointer w-full font-sans text-left rounded-md"
                      role="menuitem"
                      onClick={handleHuddleStart}
                    >
                      <Headphones size={16} />
                      <span>Start Huddle</span>
                    </button>
                    <button
                      className="flex items-center font-sans gap-2 px-2 py-2 text-sm text-[#8E8E8E]
                     hover:bg-gray-100 dark:hover:bg-dark-700 cursor-pointer w-full text-left rounded-md"
                    >
                      <Link size={16} />
                      <span>Copy Huddle Link</span>
                    </button>
                  </div>
                </div>
                <div
                  onClick={() => handleEditSetting("members")}
                  className="border border-[#EAEAEA] p-0.5 rounded-md flex gap-1 items-center max-w-[65px] relative cursor-pointer"
                >
                  <div className="flex relative">
                    {mebLoading ? (
                      <ImagesSkeleton />
                    ) : (
                      members &&
                      members?.members?.length > 0 &&
                      members?.members?.map((mem, inndex) => {
                        if (inndex > 2) {
                          return null;
                        }
                        const classes = [
                          "rounded-sm z-[30] hover:z-[50] hover:scale-[1.1]",
                          "rounded-sm -translate-x-2 z-[20] hover:z-[50] hover:scale-[1.1]",
                          "rounded-sm  -translate-x-4 z-[10] hover:z-[50] hover:scale-[1.1]",
                        ];
                        return (
                          <img
                            key={inndex}
                            className={classes[inndex] || classes[0]}
                            width={20}
                            height={20}
                            src={
                              mem?.userDisplay
                                ? mem?.userDisplay?.avatar
                                : OwnerImg
                            }
                            alt="owner image"
                          />
                        );
                      })
                    )}
                  </div>
                  {!mebLoading && (
                    <div
                      className={` ${
                        members?.count == 1 && "hidden"
                      } text-center text-[10px] -translate-x-[2px]`}
                    >
                      {members?.count}
                    </div>
                  )}
                </div>
                <div>
                  <div
                    className="cursor-pointer duration-300 hover:bg-[#0000001c] size-6 flex items-center justify-center rounded-sm dark:hover:bg-[#222529]"
                    onClick={handleChannelDelete}
                  >
                    <BsThreeDotsVertical />
                  </div>
                  {channelDelete && (
                    <DirectMessagesDotsModal
                      channelDelete={channelDelete}
                      setChannelDelete={setChannelDelete}
                      channelData={channelData}
                      // Pass editSetting state and setter to DeleteChannels
                      editSetting={editSetting}
                      setEditSetting={setEditSetting}
                      setThreadsMessage={setThreadsMessage}
                      setShowProfileModal={setShowProfileModal}
                    />
                  )}
                </div>
              </div>
            </div>

            <div className="flex h-full flex-col justify-between z-10 md:absolute w-full md:!overflow-hidden md:top-0 md:z-0">
              {/* Header - Mobile */}
              <div className="py-3 px-2 md:hidden dark:max-md:bg-[#191B1E] max-md:bg-white z-10 w-full mb-4 flex justify-between gap-4 items-center max-md:border-b absolute">
                <div className="w-full flex items-center gap-3">
                  <ArrowLeft
                    className="cursor-pointer text-xl"
                    onClick={onPressChannelBack}
                  />
                  <div
                    onClick={() => handleEditSetting("settings")}
                    className="text-sm max-w-[300px] w-full bg-[#ac99991a] px-1 rounded-md font-bold text-black dark:text-white flex items-start gap-2 py-0.5"
                  >
                    {channelData?.type === "private" ? (
                      <FaLock className="text-black dark:text-white size-4 md:size-[22px]" />
                    ) : (
                      "# "
                    )}

                    <div className="text-sm">
                      <div className="text-ellipsis max-w-[260px] text-nowrap overflow-hidden">
                        {channelData?.name}
                      </div>
                      <p className="text-xs font-normal">
                        {members?.count} members 3 tabs
                      </p>
                    </div>
                  </div>
                </div>
                <div className={`relative group`}>
                  <button
                    className="border h-[27px] flex justify-between items-center w-[50px] pr-1 pl-0.5
                   border-gray-200 p-0.5 rounded-md
                   bg-white dark:bg-dark-800 dark:text-white dark:hover:bg-dark-700 text-dark-900
                   hover:bg-gray-100 hover:border-gray-300 hover:shadow-sm
                   transition duration-200 ease-in-out cursor-pointer
                   focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-50"
                    onClick={() => dispatch(openHuddle())}
                  >
                    <div className="px-1 border-r border-gray-200">
                      <Headphones size={16} />
                    </div>
                    <ChevronDown size={16} />
                  </button>
                  <div
                    className="absolute hidden group-hover:block top-7 
                   w-max px-1 right-0 dark:bg-dark-800 bg-white rounded-lg shadow-lg py-1 z-50
                   border border-gray-200"
                    role="menu"
                  >
                    <button
                      className="flex items-center gap-2 px-2 py-2 text-sm text-[#8E8E8E]
                     hover:bg-gray-100 dark:hover:bg-dark-700 cursor-pointer w-full font-sans text-left rounded-md"
                      role="menuitem"
                      onClick={() => dispatch(openHuddle())}
                    >
                      <Headphones size={16} />
                      <span>Start Huddle</span>
                    </button>
                    <button
                      className="flex items-center font-sans gap-2 px-2 py-2 text-sm text-[#8E8E8E]
                     hover:bg-gray-100 dark:hover:bg-dark-700 cursor-pointer w-full text-left rounded-md"
                    >
                      <Link size={16} />
                      <span>Copy Huddle Link</span>
                    </button>
                  </div>
                </div>
                <div>
                  <div
                    className="cursor-pointer duration-300 hover:bg-[#0000001c] size-6 flex items-center justify-center rounded-sm dark:hover:bg-[#222529]"
                    onClick={handleChannelDelete}
                  >
                    <BsThreeDotsVertical />
                  </div>
                  {channelDelete && (
                    <DirectMessagesDotsModal
                      channelDelete={channelDelete}
                      setChannelDelete={setChannelDelete}
                      channelData={channelData}
                      // Pass editSetting state and setter to DeleteChannels
                      editSetting={editSetting}
                      setEditSetting={setEditSetting}
                      setShowProfileModal={setShowProfileModal}
                    />
                  )}
                </div>
              </div>

              {/* Chat messages */}
              <div
                ref={chatContainerRef}
                className={`flex-1 max-md:mt-16 overflow-y-auto scrollbar md:mt-[44px] pt-2 md:pt-4 md:h-[80%] !pr-0 space-y-3 mb-4`}
                style={{
                  WebkitOverflowScrolling: "touch",
                  scrollbarWidth: "thin",
                  scrollbarColor: "rgba(155, 155, 155, 0.5) transparent",
                }}
                onWheel={(e) => {
                  if (chooseSpecificDate || jumpSpecificDate) {
                    e.preventDefault();
                  }
                }}
                onTouchMove={(e) => {
                  if (chooseSpecificDate || jumpSpecificDate) {
                    e.preventDefault();
                  }
                }}
                // className="flex-1 max-md:mt-16 scrollbar overflow-y-scroll md:mt-[44px] pt-2 md:pt-4 md:h-[80%] !pr-0 space-y-3 mb-4"
              >
                {messageLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center z-20 bg-white/80 dark:bg-[#191B1E]/80">
                    <ChatLoader />
                  </div>
                ) : (
                  <>
                    <div className="flex flex-col space-y-4">
                      {loadingHistory && (
                        <div className="sticky top-0 z-10 flex items-center justify-center py-4 bg-white/95 dark:bg-[#191B1E]/95">
                          <div className="flex flex-col items-center">
                            <BsClockHistory
                              className="animate-spin mb-2 text-gray-500 dark:text-gray-400"
                              size={20}
                            />
                            <p className="text-sm text-gray-600 dark:text-gray-300">
                              Loading History...
                            </p>
                          </div>
                        </div>
                      )}

                      {(messagesData?.messages?.length === 0 ||
                        !messagesData?.hasMore) && (
                        <div className="flex-1">
                          <ChannelInfoCard
                            channel={{
                              name: channelData?.name,
                              type: channelData?.type,
                              createdAt: channelData?.createdAt,
                            }}
                            creator={{
                              name: channelData?.createdBy?.name,
                            }}
                          />
                        </div>
                      )}

                      {messages?.length > 0 &&
                        (() => {
                          let messageGroups = {};
                          let dates = [];

                          // Group messages by date
                          messages.forEach((message) => {
                            const messageDate = formatMessageDate(
                              message?.createdAt
                            );
                            if (!messageGroups[messageDate]) {
                              messageGroups[messageDate] = [];
                              dates.push(messageDate);
                            }
                            messageGroups[messageDate].push(message);
                          });

                          return (
                            <div className="space-y-6">
                              {dates.map((date) => (
                                <div
                                  key={date}
                                  className="relative message-group border-t"
                                  ref={(el) => (dateRefs.current[date] = el)}
                                >
                                  {/* Date divider stays at top of its message group */}
                                  <div className="sticky top-5 -translate-y-6 z-[11]">
                                    <DateDivider
                                      messageDate={date}
                                      handleSpecificDate={handleSpecificDate}
                                      currentDate={date}
                                    />
                                  </div>
                                  <div className="sticky top-10 z-50">
                                    {chooseSpecificDate === date && (
                                      <SpecificDateSelector
                                        setChooseSpecificDate={
                                          setChooseSpecificDate
                                        }
                                        setSpecificDate={setSpecificDate}
                                        messageDates={dates}
                                        handleJumpSpecificDate={
                                          handleJumpSpecificDate
                                        }
                                      />
                                    )}
                                  </div>
                                  {/* Messages for this date */}
                                  <div className="pt-2">
                                    <MessageGroup
                                      messages={messageGroups[date]}
                                      userAvatar={ProfileImg}
                                      threadsMessage={threadsMessage}
                                      setShowProfileModal={setShowProfileModal}
                                      setThreadsMessage={setThreadsMessage}
                                      onAddReaction={handleAddReaction}
                                      onRemoveReaction={handleRemoveReaction}
                                      onDeleteMessage={onDeleteMessage}
                                      onEditMessage={onEditMessage}
                                      currentUser={workspaceProfileInfo}
                                      setSelectedThreadsMsg={
                                        setSelectedThreadsMsg
                                      }
                                    />
                                  </div>
                                </div>
                              ))}
                            </div>
                          );
                        })()}
                    </div>
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Chat input */}
              <div className="flex items-center gap-2 px-3 sm:px-5 pb-3">
                <EnhancedInputBox
                  setNewMessage={setNewMessage}
                  newMessage={newMessage}
                  senderTo={channelData?.name}
                  attachments={attachments}
                  setAttachments={setAttachments}
                  onSendMessage={handleSendMessage}
                  isType={"CHANNEL"}
                  typeId={channelData}
                />
                {typingStatusChannelInfo && typingMember && (
                  <p className="absolute text-[9px] bottom-[-8px] pb-1 left-5 mb-1  text-gray-500 dark:text-gray-400">
                    <span className="capitalize">
                      {typingMember?.userDisplay?.name}
                    </span>{" "}
                    is typing...
                  </p>
                )}
              </div>
            </div>
            {/* Edit channel settings modal */}
            {editSetting && (
              <EditChannelSettings
                setShowProfileModal={setShowProfileModal}
                setEditSetting={setEditSetting}
                editSetting={editSetting}
                channelData={channelData}
                setChannelDelete={setChannelDelete}
                initialTab={initialEditTab}
              />
            )}
          </div>
          {showProfileModal && (
            <MemberProfile
              setShowProfileModal={setShowProfileModal}
              userProfileData={userProfileInfo}
            />
          )}
          {threadsMessage && (
            <div className="false-threads xl:w-[600px] h-[calc(100vh-58px)] w-full bg-white dark:bg-[#191B1E] shadow-lg">
              <ThreadsMessage
                setThreadsMessage={setThreadsMessage}
                userAvatar={ProfileImg}
                channelData={channelData}
                workspaceProfileInfo={workspaceProfileInfo}
                isType={"channel"}
                selectedThreadsMsg={selectedThreadsMsg}
              />
            </div>
          )}
          {jumpSpecificDate && (
            <div className="fixed inset-0 z-[999]">
              <JumpToDateCalendar
                jumpSpecificDate={jumpSpecificDate}
                setJumpSpecificDate={setJumpSpecificDate}
                handleSlectedDate={handleSlectedDate}
              />
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ChannelPage;
