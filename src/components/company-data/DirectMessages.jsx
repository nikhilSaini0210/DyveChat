import { useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react";
import { FaHeadphones, FaLock } from "react-icons/fa";
import { IoIosArrowDown } from "react-icons/io";
import { BsClockHistory, BsThreeDotsVertical } from "react-icons/bs";
import InputBox from "../common/InputBox";
import ProfileImg from "../../assets/images/png/profile.png";
import { ArrowLeft, ChevronDown, Headphones, Link } from "lucide-react";
import SlackChatImg from "../../assets/images/png/slack-chat.png";
import ChannelSkeleton from "../common/Skeletons/ChannelSkeleton";
import ImagesSkeleton from "../common/Skeletons/ImagesSkeleton";
import EditDirectMessagesSetting from "../modals/EditDirectMessagesSetting";
import DirectMessageDotsModal from "../modals/DirectMessageDotsModal";
import MemberProfile from "../modals/MemberProfile";
import { useDispatch, useSelector } from "react-redux";
import { useSocketReceiverEvents } from "../../service/Sockets/useSocketReceiverEvents";
import { onEmitSocket } from "../../service/Sockets/socket";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import SpecificDateSelector from "../modals/SpecificDateSelector";
import ChatUserInfoCard from "../common/ChatUserInfoCard";
import MessageGroup from "../common/MessageGroup"; // Import the new MessageGroup component
import {
  fetchMessagesFailure,
  fetchMessagesStart,
  oldMessages,
  startLoadingHistory,
} from "../../store/messages/oldMessagesSlice";
import { typingStatus } from "../../store/messages/typingStatusSlice";
import { SOCKET_EVENTS } from "../../service/config";
import { formatMessageDate } from "../../utilis/dateFormatted";
import {
  getBase64,
  getImageDimensions,
  getMediaDuration,
  getVideoDetails,
} from "../../utilis/mediaDetails";
import { userRegisterToSocket } from "../../store/auth/socketUserRegisterSlice";
import ChatLoader from "../common/Loader/ChatLoader";
import DateDivider from "../common/DateDivider";
import { navigateTo } from "../../utilis/navigationRef";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { user } from "../../store/auth/slice";
import JumpToDateCalendar from "../modals/JumpToDateCalendar";
import ThreadsMessage from "../modals/ThreadsMessage";
import { openHuddle } from "../../store/huddle/huddleSlice";
import { mediaUplods } from "../../store/Recording/actions";

const DirectMessages = () => {
  const location = useLocation();
  const { dm, p } = location?.state?.dmData ?? {};
  const [newMessage, setNewMessage] = useState("");
  const [channelDelete, setChannelDelete] = useState(false);
  const messagesEndRef = useRef(null);
  const [attachments, setAttachments] = useState([]);
  const [editSetting, setEditSetting] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(null);
  // const [isLoading, setIsLoading] = useState(true);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { typingStatusInfo } = useSelector(typingStatus);
  const [chooseSpecificDate, setChooseSpecificDate] = useState(null);
  const { messagesData, messageLoading, loadingHistory } =
    useSelector(oldMessages);
  const { isUserToSocket } = useSelector(userRegisterToSocket);
  const [specificDate, setSpecificDate] = useState(null);
  const dispatch = useDispatch();
  const dateRefs = useRef({});
  const chatContainerRef = useRef(null);
  const [isFetching, setIsFetching] = useState(false);
  const { userInfo } = useSelector(user);
  const [newDmMsgs, setNewDmMsgs] = useState(true);
  const [jumpSpecificDate, setJumpSpecificDate] = useState(false);
  const [threadsMessage, setThreadsMessage] = useState();
  const [selectedThreadsMsg, setSelectedThreadsMsg] = useState("");
  const [isUpdatingReactions, setIsUpdatingReactions] = useState(false);
  // const initialRenderRef = useRef(true);

  useSocketReceiverEvents({
    dmId: p?._id,
    workspaceProfileInfo: workspaceProfileInfo,
  });
  const [initialEditTab, setInitialEditTab] = useState("about");

  const [messages, setMessages] = useState([]);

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

  const handleSendMessage = async (messageData) => {
    const newMessageObj = {
      dmId: p?._id,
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

    if (messageData.linkPreviews && messageData.linkPreviews.length > 0) {
      newMessageObj.linkPreviews = [...messageData.linkPreviews];
    }

    if (messageData.attachments && messageData.attachments.length > 0) {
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
              let base64Data = "";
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

              console.log("response------->", response);
              if (response?.success) {
                return {
                  filename: response.filename,
                  // type: response.type,
                  type: attachment.isVideo ? "video" : "audio",
                  extension:
                    attachment.name?.split(".").pop()?.toLowerCase() || "webm",
                  url: response.url, // Use preview URL for dummy playback
                  size: response.size,
                  duration: attachment.duration || attachment.recordingDuration,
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

        console.log("✅ Dummy recorded files processed:", filteredAttachments);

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

    setMessages([...messages, newMessageObj]);

    await onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.DIRECT_MESSAGE,
      data: newMessageObj,
    });

    setNewMessage("");
    setAttachments([]);
  };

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
          dmId: p?._id,
        },
      });
    } else {
      onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.ADD_REACTION,
        data: {
          messageId,
          emoji,
          userId: workspaceProfileInfo?._id,
          dmId: p?._id,
          userDisplay: workspaceProfileInfo?.userDisplay,
        },
      });
    }

    setTimeout(() => {
      restoreScroll();
      setIsUpdatingReactions(false);
    }, 0);
  };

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
        dmId: p?._id,
      },
    });

    // Restore scroll position after a brief delay
    setTimeout(() => {
      restoreScroll();
      setIsUpdatingReactions(false);
    }, 0);
  };

  // Scroll to bottom helper function
  const scrollToBottom = () => {
    if (!isUpdatingReactions) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleChannelDelete = () => {
    setChannelDelete(true);
  };

  const handleEditSetting = (initialTab = "about") => {
    setEditSetting(true);
    setInitialEditTab(initialTab);
  };

  const handleSpecificDate = (messageDate) => {
    setChooseSpecificDate(messageDate);
  };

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

  useEffect(() => {
    // Only scroll if there are new messages
    if (newDmMsgs && !isUpdatingReactions) {
      scrollToBottom();
    }
  }, [messages, newDmMsgs, isUpdatingReactions]);

  useEffect(() => {
    const onConnectedToDM = async () => {
      try {
        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.DM_OPEN,
          data: { dmId: p?._id, userId: userInfo?._id },
        });

        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.FETCH_OLD_MESSAGES,
          data: { dmId: p._id },
        });
        setNewDmMsgs(true);
        console.log("Successfully joined DM ✅");
      } catch (error) {
        dispatch(fetchMessagesFailure("Failed to connect to Dm"));
        console.log("Failed to connect to DM:", error);
      }
    };

    if (p?._id && workspaceProfileInfo && isUserToSocket && userInfo) {
      dispatch(fetchMessagesStart());
      onConnectedToDM();
    }
  }, [p?._id, workspaceProfileInfo, isUserToSocket, dispatch, userInfo]);

  useEffect(() => {
    if (messagesData) {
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

  useEffect(() => {
    if (specificDate) {
      scrollToDate(specificDate);
    }
  }, [specificDate]);

  const elements = document.querySelectorAll(".index-one");
  if (channelDelete) {
    elements.forEach((el) => el.classList.add("!z-0"));
  } else {
    elements.forEach((el) => el.classList.remove("!z-0"));
  }

  useEffect(() => {
    const container = chatContainerRef.current;
    if (!container) return;

    const handleScroll = async () => {
      if (!container || isFetching || !messagesData?.hasMore) return;

      if (container.scrollTop === 0) {
        setNewDmMsgs(false);
        dispatch(startLoadingHistory());
        setIsFetching(true);

        const scrollHeightBefore = container.scrollHeight;

        const oldestMessage = messages[0];
        const before = oldestMessage?.createdAt;

        await onEmitSocket({
          event: SOCKET_EVENTS.EMITTER.FETCH_OLD_MESSAGES,
          data: { dmId: p._id, limit: 50, before: before },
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
  }, [dispatch, isFetching, messages, messagesData?.hasMore, p?._id]);

  const onPressBack = async () => {
    if (p && userInfo) {
      navigateTo(-1);
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: { userId: userInfo?._id, dmId: p?._id },
      });
    }
  };

  return (
    <div className="flex h-full">
      <div className="w-full overflow-hidden h-full md:h-[92.8vh] 2xl:2xl:h-[calc(100vh-64px)] max-md:fixed max-md:top-0 max-md:left-0 max-md:w-full max-md:z-50 !bg-white dark:!bg-[#191B1E] relative">
        <div className="h-[43.54px] pl-4 remove-z-index pr-3 b-10 max-md:hidden border-b mb-4 flex relative bg-white justify-between dark:bg-[#191B1E] items-center dark:!border-[#2A282E]">
          <button
            className="text-base capitalize group font-cal-sans hover:bg-[#eae7eab3] py-[4px] cursor-pointer rounded-sm dark:hover:bg-[#2A282E] font-semibold tracking-widest text-black dark:text-[#CBCCCD] flex items-center gap-2 px-1"
            onClick={() => handleEditSetting("about")}
          >
            <img
              width={22}
              height={22}
              className="rounded"
              src={
                dm?.userDisplay?.avatar ? dm?.userDisplay?.avatar : ProfileImg
              }
              alt="profile image"
            />
            {dm?.userDisplay?.name}
            <ChevronDown className="group-hover:opacity-100 opacity-0 duration-300 size-3.5" />
          </button>
          <div className="flex gap-3 items-center">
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
                className="absolute hidden group-hover:block top-[26px] 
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
                <DirectMessageDotsModal
                  channelDelete={channelDelete}
                  setChannelDelete={setChannelDelete}
                  setShowProfileModal={setShowProfileModal}
                  dm={dm}
                />
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-col justify-between z-10 md:absolute w-full md:!overflow-hidden md:top-0 h-full md:z-0">
          <div className="py-3 px-2 md:hidden dark:max-md:bg-[#191B1E] max-md:bg-white z-1 w-full mb-4 flex justify-between gap-4 items-center max-md:border-b absolute">
            <div className="w-full flex items-center gap-3">
              <ArrowLeft
                className="cursor-pointer text-xl"
                onClick={onPressBack}
              />
              <div className="text-sm max-w-[300px] w-full bg-[#ac99991a] px-1 rounded-md font-bold text-black dark:text-white flex items-center gap-2 py-0.5">
                <button
                  className="group hover:bg-[#eae7eab3] py-[4px] cursor-pointer rounded-sm dark:hover:bg-[#2A282E] flex items-center gap-2 px-1"
                  onClick={() => handleEditSetting("about")}
                >
                  <div>
                    <img
                      width={22}
                      height={22}
                      className="rounded size-[26px]"
                      src={
                        dm?.userDisplay?.avatar
                          ? dm?.userDisplay?.avatar
                          : ProfileImg
                      }
                      alt="profile image"
                    />
                  </div>
                  <div>
                    <div className="font-semibold tracking-widest text-black dark:text-[#CBCCCD] text-xs sm:text-base capitalize font-cal-sans">
                      {dm?.userDisplay?.name}
                    </div>
                    <div className="text-[10px] leading-[100%] font-normal text-start text-black dark:text-[#CBCCCD]">
                      1 tabs
                    </div>
                  </div>
                  <ChevronDown className="group-hover:opacity-100 opacity-0 duration-300 size-3.5" />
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
                <DirectMessageDotsModal
                  channelDelete={channelDelete}
                  setChannelDelete={setChannelDelete}
                  setShowProfileModal={setShowProfileModal}
                  dm={dm}
                />
              )}
            </div>
          </div>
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
            // className="flex-1 max-md:mt-16 overflow-x-hidden scrollbar overflow-y-scroll md:mt-[44px] pt-2 md:pt-4 md:h-[80%] !pr-0 mb-4"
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
                      <ChatUserInfoCard
                        user={{
                          name: dm?.userDisplay?.name,
                          avatar: dm?.userDisplay?.avatar || ProfileImg,
                          status: "active",
                        }}
                        setShowProfileModal={setShowProfileModal}
                      />
                    </div>
                  )}

                  {/* Updated Message Rendering with MessageGroup */}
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
                              className="message-group border-t"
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

                              {/* Use the MessageGroup component to handle message grouping */}
                              <div className="pt-2">
                                <MessageGroup
                                  messages={messageGroups[date]}
                                  userAvatar={ProfileImg}
                                  setThreadsMessage={setThreadsMessage}
                                  onAddReaction={handleAddReaction}
                                  onDeleteMessage={onDeleteMessage}
                                  onEditMessage={onEditMessage}
                                  currentUser={workspaceProfileInfo}
                                  setSelectedThreadsMsg={setSelectedThreadsMsg}
                                  p={p}
                                  onRemoveReaction={handleRemoveReaction}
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
          <div className="flex items-center gap-2 px-3 sm:px-5 pb-3 max-md:pb-4">
            <InputBox
              setNewMessage={setNewMessage}
              newMessage={newMessage}
              senderTo={dm?.userDisplay?.name}
              attachments={attachments}
              setAttachments={setAttachments}
              onSendMessage={handleSendMessage}
              isType={"DM"}
              typeId={p}
            />
          </div>
          {typingStatusInfo &&
            typingStatusInfo?.isTyping &&
            p?._id === typingStatusInfo?.dmId && (
              <p className="absolute text-[9px] bottom-[-8px] pb-1 left-5 mb-1  text-gray-500 dark:text-gray-400">
                <span className="capitalize">{dm?.userDisplay?.name}</span> is
                typing...
              </p>
            )}
        </div>
        {editSetting && (
          <EditDirectMessagesSetting
            setEditSetting={setEditSetting}
            editSetting={editSetting}
            channelDelete={channelDelete}
            setChannelDelete={setChannelDelete}
            setShowProfileModal={setShowProfileModal}
            dm={dm}
            initialTab={initialEditTab}
          />
        )}
      </div>
      {showProfileModal && (
        <MemberProfile
          setShowProfileModal={setShowProfileModal}
          userProfileData={dm}
        />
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
      {threadsMessage && (
        <div className="false-threads lg:w-[600px] h-[calc(100vh-58px)] w-full bg-white dark:bg-[#191B1E] shadow-lg">
          <ThreadsMessage
            setThreadsMessage={setThreadsMessage}
            userAvatar={ProfileImg}
            senderData={dm}
            workspaceProfileInfo={workspaceProfileInfo}
            selectedThreadsMsg={selectedThreadsMsg}
            isType={"dm"}
          />
        </div>
      )}
    </div>
  );
};

export default DirectMessages;
