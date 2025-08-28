import React, { useEffect, useState } from "react";
import { CiSearch } from "react-icons/ci";
import { MdEditSquare } from "react-icons/md";
import ProfileImg from "../../assets/images/png/profile.png";
import { getWorkspaces } from "../../store/workspace/actions";
import { useDispatch, useSelector } from "react-redux";
import { user } from "../../store/auth/slice";
import { getWorkspaceProfile } from "../../store/workspaceProfile/actions";
import { fetchAllDms } from "../../store/messages/actions";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { allDms } from "../../store/messages/dmsSlice";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import {
  DirectMessagesArrowIcon,
  DirectMessagesEditIcon,
} from "../common/Icons";
import { useLocation } from "react-router-dom";
import DirectMessagesImg from "../../assets/images/svg/direct-messages.svg";
import { navigateTo } from "../../utilis/navigationRef";
import {
  alreadyInDm,
  unReadCounter,
} from "../../store/messages/unReadCounterSlice";
import { convertTo12HourTime } from "../../utilis/dateFormatted";
import { useSocketReceiverEvents } from "../../service/Sockets/useSocketReceiverEvents";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem,
} from "../../utilis/localStorage";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { userRegisterToNotification } from "../../store/notificstion/notificationUserRegister";
import { useSocketNotificationReceiverEvents } from "../../service/Notification/useSocketNotificationReceiverEvents";

const DirectMessages = () => {
  const { userInfo } = useSelector(user);
  const { workspaceInfo, success } = useSelector(selectedWorkspace);
  const dispatch = useDispatch();
  const { dms } = useSelector(allDms) || { dms: [] }; // Provide default empty array
  const [searchName, setSearchName] = useState("");
  const [directMessages, setDirectMessages] = useState([]);
  const { workspacesInfo } = useSelector(getAllWorkspaces);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { newDm, dmUnreadCount } = useSelector(unReadCounter);
  const [showUnreadOnly, setShowUnreadOnly] = useState(false);
  const location = useLocation();
  const { isUserToNotification } = useSelector(userRegisterToNotification);
  useSocketNotificationReceiverEvents({
    isUserToNotification,
    userInfo,
    workspaceProfileInfo,
  });
  useSocketReceiverEvents({ dms });

  const onSearchDm = (e) => {
    const s = e.target.value.toLowerCase();
    setSearchName(s);

    // Add null check for dms before filtering
    if (dms && Array.isArray(dms)) {
      const st = dms.filter((dm) =>
        dm?.participants?.some((participant) =>
          participant?.userDisplay?.name?.toLowerCase().includes(s)
        )
      );

      if (s) {
        setDirectMessages(st);
      } else {
        setDirectMessages(dms);
      }
    }
  };

  // Handle navigation to a specific DM chat
  const navigateToDm = async (dm, p) => {
    dispatch(alreadyInDm(p));
    const data = { userId: userInfo?._id, dmId: p?._id };

    const sto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);

    if (sto) {
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: sto,
      });
      await removeLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);
    }

    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
    }

    await onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.DM_OPEN,
      data: data,
    });
    await setLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE, data);
    navigateTo(`/home/dm/${dm?.userDisplay?.name}`, { dmData: { dm, p } });
  };

  const onUnreads = (type) => {
    setShowUnreadOnly(type === "on");
    if (type === "on") {
      filterUnreadMessages();
    } else {
      setDirectMessages(dms || []);
    }
  };

  // Add new function to filter unread messages
  const filterUnreadMessages = () => {
    if (dmUnreadCount?.length > 0) {
      const filteredMessages = dms?.filter((dm) =>
        dmUnreadCount.some(
          (unread) => unread.dmId === dm._id && unread.unreadCount > 0
        )
      );
      setDirectMessages(filteredMessages || []);
    } else {
      setDirectMessages([]);
    }
  };

  // Add useEffect to update filtered messages when dmUnreadCount changes
  useEffect(() => {
    if (showUnreadOnly) {
      filterUnreadMessages();
    }
  }, [dmUnreadCount, dms, showUnreadOnly]);

  // Sample messages array - replace with actual data from your Redux store
  // const [messages, setMessages] = useState([
  //   {
  //     id: 1,
  //     name: "Anshul",
  //     message: "Hello How Are You",
  //     time: "6:05PM",
  //     isOnline: true,
  //     profileImg: ProfileImg,
  //     hasBorder: true,
  //   },
  //   {
  //     id: 2,
  //     name: "Sarah",
  //     message: "Can we discuss the project?",
  //     time: "5:30PM",
  //     isOnline: true,
  //     profileImg: ProfileImg,
  //     hasBorder: true,
  //   },
  //   {
  //     id: 3,
  //     name: "Michael",
  //     message: "Meeting scheduled for tomorrow",
  //     time: "4:15PM",
  //     isOnline: false,
  //     profileImg: ProfileImg,
  //     hasBorder: true,
  //   },
  //   {
  //     id: 4,
  //     name: "Jessica",
  //     message: "Thanks for the help!",
  //     time: "2:45PM",
  //     isOnline: true,
  //     profileImg: ProfileImg,
  //     hasBorder: true,
  //   },
  //   {
  //     id: 5,
  //     name: "David",
  //     message: "Please review the document",
  //     time: "Yesterday",
  //     isOnline: false,
  //     profileImg: ProfileImg,
  //     hasBorder: true,
  //   },
  // ]);

  useEffect(() => {
    if (userInfo && !workspacesInfo) {
      dispatch(getWorkspaces(true));
    }
  }, [dispatch, userInfo, workspacesInfo]);

  useEffect(() => {
    if (success && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      if (!workspaceProfileInfo) {
        dispatch(getWorkspaceProfile(workspaceId));
      }
    }
  }, [success, workspaceInfo, dispatch, workspaceProfileInfo, dms]);

  useEffect(() => {
    if (workspaceInfo) {
      const data = {
        workspaceId: workspaceInfo?._id,
      };
      if (!dms) {
        dispatch(fetchAllDms(data, true));
      }
    }
  }, [dispatch, dms, workspaceInfo]);

  useEffect(() => {
    if (dms && dms?.length > 0) {
      setDirectMessages(dms);
    }
  }, [dms]);

  return (
    <div className="flex h-full items-start">
      <div className="bg-white border-r max-md:h-[68vh] max-md:overflow-y-scroll md:max-w-[350px] w-full dark:bg-[#191B1E] h-screen pb-16 overflow-y-auto scrollbar relative">
        <div className="flex w-full sticky top-0 px-4 py-3 pl-2.5 border-b z-10 bg-white dark:bg-[#191B1E] justify-between items-center">
          <button className="text-dark-900 dark:text-gray-700 text-start px-2 group py-0.5 hover:bg-[#dadadab0] hover:rounded-sm duration-100 font-cal-sans !border-b-[#2A282E] cursor-pointer leading-[133%] font-medium flex items-center tracking-wider dark:hover:bg-[#2A282E]">
            Direct Messages
            <DirectMessagesArrowIcon />
          </button>
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold text-dark-900 dark:text-gray-700 leading-[150%]">
              Unreads
            </div>
            <label className="relative inline-block w-7.5 h-[16px] text-[17px]">
              <input
                type="checkbox"
                className="opacity-0 w-0 h-0 peer"
                checked={showUnreadOnly}
                onChange={(e) => onUnreads(e.target.checked ? "on" : "off")}
              />
              <span className="absolute top-0 left-0 right-0 bottom-0 !bg-transparent border !border-gray-700 rounded-full transition duration-400 cursor-pointer peer-checked:bg-dark-800 peer-checked:border-blue-600"></span>
              <span className="absolute left-[3.70px] cursor-pointer top-[7.69px] -translate-y-1/2 size-[10px] bg-gray-700 rounded-full transition duration-400 peer-checked:translate-x-3 peer-checked:bg-[#BDA8C4]"></span>
            </label>
            {/* <MdEditSquare className="text-white text-xl" /> */}
            {/* <div className="ml-1 p-1 duration-300 cursor-pointer hover:bg-[#ffffff14] rounded-sm">
              <DirectMessagesEditIcon />
            </div> */}
          </div>
        </div>

        <div className="rounded-md mx-4 focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border-[#ffffff82] mt-3 flex items-center gap-2 px-3 h-9 border bg-[#d1d2d326]">
          <CiSearch className="text-dark-900 dark:text-[#BEA7C3]" />
          <input
            className="w-full text-sm outline-none text-dark-900 placeholder:text-dark-900 dark:placeholder:text-[#BEA7C3] dark:text-white"
            type="search"
            placeholder="Find a DM"
            value={searchName}
            onChange={(e) => onSearchDm(e)}
          />
        </div>

        {/* Use optional chaining and ensure directMessages is an array before mapping */}
        {Array.isArray(directMessages) && directMessages?.length > 0 ? (
          directMessages?.map((p, index) => {
            // Ensure p and p.participants exist and are arrays before mapping
            if (!p || !Array.isArray(p?.participants)) return null;

            return p.participants.map((participant, idx) => {
              // Skip if participant or userDisplay is undefined
              if (!participant || !participant.userDisplay) return null;

              const dmSlug = participant.userDisplay.name
                ?.replace(/\s+/g, "-")
                ?.toLowerCase();
              const isActive = location.pathname === `/home/dm/${dmSlug}`;

              // Skip if this participant is the current user
              if (userInfo?._id === participant.userId) {
                return null;
              }

              const ndm = newDm?.find((n) => n?.dmId === p?._id);

              return (
                <button
                  key={`${index}-${idx}`}
                  className={`cursor-pointer w-full text-start flex justify-between px-3 gap-4 py-3 hover:bg-[#d1d2d326] border-b ${
                    isActive ? "bg-[#d1d2d350]" : ""
                  }`}
                  onClick={() => navigateToDm(participant, p)}
                >
                  <div className="flex items-start gap-3">
                    {/* Profile Picture */}
                    <div>
                      <div className="relative w-fit">
                        <img
                          width={36}
                          height={36}
                          src={participant.userDisplay?.avatar || ProfileImg}
                          alt="profile image"
                          className="rounded-sm"
                        />
                        <span className="bg-green-600 rounded-sm size-3 absolute -bottom-1 -right-1"></span>
                      </div>
                    </div>

                    {/* Message Content */}
                    <div className="flex-1">
                      <div className="flex">
                        <p className="dark:text-white text-dark-900 font-bold leading-[100%] text-sm capitalize">
                          {participant.userDisplay?.name ?? "User"}
                        </p>
                        <div className="flex absolute right-3">
                          {(ndm?.message?.createdAt ||
                            p?.lastMessage?.createdAt) && (
                            <div className="dark:text-[#f9edffcc] text-gray-500 text-xs ml-2 whitespace-nowrap">
                              {convertTo12HourTime(
                                ndm?.message?.createdAt ||
                                  p?.lastMessage?.createdAt
                              )}
                            </div>
                          )}

                          {dmUnreadCount &&
                            dmUnreadCount?.length > 0 &&
                            dmUnreadCount?.map((unread, index) => {
                              const { dmId, unreadCount, senderId } = unread;
                              if (
                                dmId === p?._id &&
                                unreadCount > 0 &&
                                senderId !== workspaceProfileInfo?._id
                              )
                                return (
                                  <div
                                    key={index}
                                    className="bg-purple-300 ml-1 flex items-center justify-center text-purple-900 font-semibold rounded-full px-2 text-xs"
                                  >
                                    {unreadCount}
                                  </div>
                                );

                              return null;
                            })}
                          {/* Timestamp */}
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-2">
                        <p className="font-normal w-60 text-gray-600 dark:text-[#f9edffcc] text-sm truncate leading-[100%]">
                          {ndm?.message?.text ||
                            p?.lastMessage?.text ||
                            "Start a conversation"}
                        </p>
                      </div>
                    </div>
                  </div>
                </button>

                // <button
                //   key={`${index}-${idx}`}
                //   className={`cursor-pointer w-full text-start flex justify-between px-5 gap-4 py-3 mt-3 hover:bg-[#d1d2d326] border-b ${
                //     isActive ? "bg-[#d1d2d350]" : ""
                //   }`}
                //   onClick={() => navigateToDm(participant, p)}
                // >
                //   <div className="flex items-start gap-3">
                //     <div>
                //       <div className="relative w-fit">
                //         <img
                //           width={36}
                //           height={36}
                //           src={participant.userDisplay?.avatar || ProfileImg}
                //           alt="profile image"
                //           className="rounded-sm"
                //         />
                //         <span className="bg-green-600 rounded-sm size-3 absolute -bottom-1 -right-1"></span>
                //       </div>
                //     </div>
                //     <div>
                //       <div>
                //         <p className="text-white font-bold leading-[100%] text-sm capitalize">
                //           {participant.userDisplay?.name ?? "User"}
                //         </p>
                //       </div>
                //       <div className="flex">
                //         <p className="font-normal text-[#f9edffcc] text-sm">
                //           {ndm?.message?.text ?? p?.lastMessage?.text}
                //         </p>
                //         {dmUnreadCount &&
                //           dmUnreadCount?.length > 0 &&
                //           dmUnreadCount?.map((unread, index) => {
                //             const { dmId, unreadCount, senderId } = unread;
                //             if (
                //               dmId === p?._id &&
                //               unreadCount > 0 &&
                //               senderId !== workspaceProfileInfo?._id
                //             )
                //               return (
                //                 <div
                //                   key={index}
                //                   className="bg-purple-300 w-[30px] flex items-center justify-center text-purple-900 font-semibold rounded-full px-2 py-0.5 text-xs"
                //                 >
                //                   {unreadCount}
                //                 </div>
                //               );

                //             return null;
                //           })}

                //         <div className="text-[#f9edffcc]">
                //           {convertTo12HourTime(
                //             ndm?.message?.createdAt ?? p?.lastMessage?.createdAt
                //           )}
                //         </div>
                //       </div>
                //     </div>
                //   </div>
                // </button>
              );
            });
          })
        ) : (
          <div className="text-white text-center mt-4 px-4">
            No direct messages available
          </div>
        )}
      </div>
      <div className="w-full max-md:hidden h-screen dark:bg-[#191B1E] flex items-center justify-center">
        <img
          src={DirectMessagesImg}
          width={278}
          height={252}
          alt="direct messages"
        />
      </div>
    </div>
  );
};

export default DirectMessages;
