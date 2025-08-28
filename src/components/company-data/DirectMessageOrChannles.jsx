"use client";
import { useEffect, useState } from "react";
import { Lock, PlusIcon, Search, X } from "lucide-react";
import { useLocation } from "react-router-dom";
import { IoIosArrowDown } from "react-icons/io";
import CreateChannels from "../modals/CreateChannels";
import ProfileImg from "../../assets/images/png/profile.png";
import { useDispatch, useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { createChannel, getOwnChannels } from "../../store/channels/actions";
import { user } from "../../store/auth/slice";
import AddChannel from "../modals/AddChannel";
import InvitePeoples from "../modals/InvitePeoples";
import {
  myChannels,
  resetFetchChannels,
  startCreateChannel,
} from "../../store/channels/mychannelsSlice";
import { clearSendInvite } from "../../store/workspace/sendInviteSlice";
import DirectMessages from "../modals/DirectMessages";
import { allDms } from "../../store/messages/dmsSlice";
import { DownArrowIcon, HashIcon, UpArrowIcon } from "../common/Icons";
import { navigateTo } from "../../utilis/navigationRef";
import { fetchChannelSuccess } from "../../store/channels/channelSlice";
import { typingStatus } from "../../store/messages/typingStatusSlice";
import ThreeDotLoader from "../common/Loader/ThreeDotLoader";
import NotificationBadge from "../common/NotificationBadge";
import {
  alreadyInDm,
  unReadCounter,
} from "../../store/messages/unReadCounterSlice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { useSocketReceiverEvents } from "../../service/Sockets/useSocketReceiverEvents";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem,
} from "../../utilis/localStorage";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { showNotification } from "../../service/Notification/notificationToast";
import { useSocketNotificationReceiverEvents } from "../../service/Notification/useSocketNotificationReceiverEvents";
import { userRegisterToNotification } from "../../store/notificstion/notificationUserRegister";
import { useSocketHuddleReceiverEvents } from "../../service/Huddle/useSocketHuddleReceiverEvents";

const DirectMessageOrChannles = () => {
  const location = useLocation();
  const [showChannels, setShowChannels] = useState(true);
  const [showDMs, setShowDMs] = useState(true);
  const [channelsFlow, setShowChannelsFlow] = useState(false);
  const [isPrivateChannel, setIsPrivateChannel] = useState(false);
  const [channelInput, setChannelInput] = useState("");
  const [directMessage, setDirectMessage] = useState(false);
  const [addChannels, setAddChannels] = useState(false);
  const [invitePeople, setInvitePeople] = useState(false);
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { userInfo } = useSelector(user);
  const dispatch = useDispatch();
  const { channels: channelsLists, success } = useSelector(myChannels);
  const { dms: directMessages } = useSelector(allDms);
  const { typingStatusInfo } = useSelector(typingStatus);
  const { channelUnreadCount, dmUnreadCount, isinDm } =
    useSelector(unReadCounter);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { isUserToNotification } = useSelector(userRegisterToNotification);

  useSocketNotificationReceiverEvents({
    isUserToNotification,
    userInfo,
    workspaceProfileInfo,
  });

  useSocketReceiverEvents({
    dms: directMessages,
    channels: channelsLists,
    workspaceProfileInfo: workspaceProfileInfo,
  });

  useSocketHuddleReceiverEvents({
    workspaceProfileInfo: workspaceProfileInfo,
  });

  const channelsList =
    channelsLists && channelsLists.length > 0
      ? channelsLists.filter((channel) => !channel.isArchived)
      : [];

  const handleCreateChannelFlow = () => {
    dispatch(resetFetchChannels());
    setShowChannelsFlow(true);
  };

  const handleCreateChannel = () => {
    let trimmedName = channelInput.trim();
    if (trimmedName.endsWith("-")) {
      trimmedName = trimmedName.slice(0, -1);
    }
    if (!trimmedName) {
      showNotification.error(
        "Enter channel name like this plan-budget or planbudget"
      );
      return;
    }

    if (workspaceInfo) {
      dispatch(startCreateChannel());
      const newChannel = {
        workspaceId: workspaceInfo?._id,
        name: trimmedName,
        description: "A description fro the channel.",
        type: isPrivateChannel ? "private" : "public",
        workspaceName: workspaceInfo?.name,
        isGeneral: false,
        topic: "The topic of the channel",
        customSettings: {
          allowThreads: true,
          sendWelcomeMessages: true,
          defaultNotificationPref: "all",
        },
      };

      dispatch(createChannel(newChannel));
    }
  };

  const handleAddChannels = () => {
    dispatch(resetFetchChannels());
    setAddChannels(true);
  };

  const handleInvitePeople = async () => {
    dispatch(clearSendInvite());
    setInvitePeople(true);
  };

  const handleDirectMessages = () => {
    setDirectMessage(true);
  };

  const handleCannel = async (channel) => {
    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
      await removeLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);
    }

    const sto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);
    if (sto) {
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: sto,
      });
    }

    dispatch(fetchChannelSuccess(channel));
    const cwIds = { channelId: channel?.id, workspaceId: channel?.workspaceId };
    await removeLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS);
    await setLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE, {
      channelId: channel?._id,
    });
    await setLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS, cwIds);
    navigateTo(`/home/channel/${channel?.name}`, { cwIds });

    setTimeout(() => {
      dispatch(alreadyInDm(null));
    }, 500);
  };

  const onMemberName = async (dm, p) => {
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

    dispatch(alreadyInDm(p));

    await onEmitSocket({
      event: SOCKET_EVENTS.EMITTER.DM_OPEN,
      data: data,
    });
    await setLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE, data);
    navigateTo(`/home/dm/${dm?.userDisplay?.name}`, { dmData: { dm, p } });
  };

  const handleBrowseChannels = async () => {
    navigateTo("/browse-channels");
    const sto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);
    if (sto) {
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: sto,
      });
    }
    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
    }

    setTimeout(() => {
      dispatch(alreadyInDm(null));
    }, 500);
  };

  useEffect(() => {
    if (success) {
      setChannelInput("");
      setIsPrivateChannel(false);
      setShowChannelsFlow(false);
      setAddChannels(false);
    }
  }, [success]);

  const onRemove = (dmToRemove, parentDmId) => {
    if (workspaceInfo?._id && parentDmId && dmToRemove?.userId) {
      // dispatch(
      //   removeParticipantFromDm(
      //     workspaceInfo?._id,
      //     parentDmId,
      //     dmToRemove.userId
      //   )
      // );
    }
  };

  return (
    <div>
      {/* CHANNELS */}
      <div>
        <div className="flex gap-1 relative dark:!border-t-[#2A282E] pt-3.5 items-center pl-2 mt-1">
          <div
            className="flex items-center cursor-pointer"
            onClick={() => setShowChannels(!showChannels)}
          >
            {showChannels ? (
              <div className="size-4 relative left-[2px] rounded-sm flex items-center justify-center">
                <DownArrowIcon />
              </div>
            ) : (
              <div className="size-4 relative left-[2px] rounded-sm flex items-center justify-center">
                <UpArrowIcon />
              </div>
            )}
          </div>
          <div className="relative">
            <button
              disabled={workspaceInfo?.ownerId !== userInfo?._id}
              className="flex items-center gap-1 group text-dark-900 p-1 hover:bg-[#dadadab0] dark:hover:bg-[#2A282E] text-sm sm:text-base leading-[100%] dark:text-[#969598] hover:rounded-sm duration-300 cursor-pointer"
              onClick={() => {
                setDirectMessage(false);
                handleCreateChannelFlow(true);
              }}
            >
              Channels
              <IoIosArrowDown className="relative top-px group-hover:opacity-100 duration-300 opacity-0" />
            </button>
            <div className="px-6 relative">
              <CreateChannels
                handleCreateChannel={handleCreateChannel}
                setChannelInput={setChannelInput}
                directMessage={directMessage}
                addChannels={addChannels}
                setAddChannels={setAddChannels}
                setIsPrivateChannel={setIsPrivateChannel}
                channelInput={channelInput}
                isPrivateChannel={isPrivateChannel}
                channelsFlow={channelsFlow}
                setShowChannelsFlow={setShowChannelsFlow}
              />
            </div>
          </div>
        </div>
        {showChannels && (
          <div className="space-y-2">
            {channelsList?.map((channel, index) => {
              const isActive =
                location.pathname === `/home/channel/${channel?.name}`;
              return (
                <div
                  key={index}
                  onClick={() => handleCannel(channel)}
                  className={`relative ml-[6px] flex mt-1 gap-2.5 w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg ${
                    isActive ? "bg-[#353935] dark:bg-[#555658] !text-white" : ""
                  }`}
                >
                  {channel?.type === "private" ? (
                    <div className="w-[10px]">
                      <Lock
                        size={20}
                        className={`${
                          isActive && "!text-white"
                        } text-dark-900 dark:text-[#969598] h-3 w-2.5 !mr-0 group-hover:text-white`}
                      />
                    </div>
                  ) : (
                    <div className="w-[10px]">
                      <HashIcon
                        className={`${
                          isActive
                            ? "!stroke-white"
                            : "group-hover:stroke-white"
                        }`}
                      />
                    </div>
                  )}
                  <button
                    className={`text-sm sm:text-base text-start max-w-[220px] overflow-hidden text-nowrap text-ellipsis cursor-pointer leading-[133%] group-hover:text-white ${
                      isActive
                        ? "text-white"
                        : "text-dark-900 dark:text-[#969598]"
                    }`}
                  >
                    {channel?.name}
                  </button>
                  {channelUnreadCount &&
                    channelUnreadCount?.length > 0 &&
                    channelUnreadCount?.map((unread, index) => {
                      const { channelId, unreadCount } = unread;
                      if (channelId !== channel._id) {
                        return null;
                      }
                      return (
                        <NotificationBadge
                          key={index}
                          notifCount={unreadCount}
                        />
                      );
                    })}
                </div>
              );
            })}
            <li
              className="relative flex mt-1 ml-1 gap-[6px] w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg"
              onClick={handleBrowseChannels}
            >
              <span className="bg-[#bcb8bc4d] group-hover:bg-white group-hover:text-dark-900 dark:bg-[#2A282E] dark:text-[#969598] text-dark-900 rounded-sm p-[3px]">
                <Search className="w-[10px] h-[10px] stroke-2" />
              </span>
              Browse all channels
            </li>
            {workspaceInfo?.ownerId === userInfo?._id && (
              <div className="relative">
                <li
                  className="relative flex mt-1 ml-1 gap-[6px] w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg"
                  onClick={handleAddChannels}
                >
                  <span className="bg-[#bcb8bc4d] dark:text-[#969598] group-hover:bg-white group-hover:text-dark-900 dark:bg-[#2A282E] text-dark-900 rounded-sm size-4 p-[1px] flex justify-center items-center">
                    <PlusIcon />
                  </span>
                  Add channels
                </li>
                {/* ADD CHANNELS FLOW START FROM HERE */}
                {addChannels && (
                  <div className="px-6">
                    <AddChannel
                      handleCreateChannel={handleCreateChannel}
                      setChannelInput={setChannelInput}
                      directMessage={directMessage}
                      addChannels={addChannels}
                      setAddChannels={setAddChannels}
                      setIsPrivateChannel={setIsPrivateChannel}
                      channelInput={channelInput}
                      isPrivateChannel={isPrivateChannel}
                      channelsFlow={channelsFlow}
                      setShowChannelsFlow={setShowChannelsFlow}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* DIRECT MESSAGES */}
      <div>
        {/* <div className="flex relative border-t dark:!border-t-[#2A282E] pt-3.5 items-center pl-3.5 mt-2.5">
          <div
            className="flex items-center cursor-pointer"
            onClick={() => setShowDMs(!showDMs)}
          >
            {showDMs ? (
              <div className="size-[20px] rounded-sm flex items-center justify-center">
                <DownArrowIcon />
              </div>
            ) : (
              <div className="size-[20px] rounded-sm flex items-center justify-center">
                <UpArrowIcon />
              </div>
            )}
          </div>
          <div className="relative">
            <button
              className="flex items-center gap-1 group text-dark-900 p-1 hover:bg-[#dadadab0] dark:hover:bg-[#2A282E] text-sm sm:text-base leading-[100%] dark:text-[#969598] hover:rounded-sm duration-300 cursor-pointer"
              // onClick={handleDirectMessages}
            >
              Direct Messages
              <IoIosArrowDown className="relative top-px group-hover:opacity-100 duration-300 opacity-0" />
            </button>
            {directMessage && (
              <div className="px-6 relative">
                <DirectMessages
                  handleCreateChannel={handleCreateChannel}
                  setChannelInput={setChannelInput}
                  directMessage={directMessage}
                  setDirectMessage={setDirectMessage}
                  addChannels={addChannels}
                  setAddChannels={setAddChannels}
                  setIsPrivateChannel={setIsPrivateChannel}
                  channelInput={channelInput}
                  isPrivateChannel={isPrivateChannel}
                  channelsFlow={channelsFlow}
                  setShowChannelsFlow={setShowChannelsFlow}
                />
              </div>
            )}
          </div>
        </div> */}
        <div className="flex gap-[5px] relative border-t dark:!border-t-[#2A282E] pt-3.5 items-center pl-[9px] mt-2.5">
          <div
            className="flex items-center cursor-pointer"
            onClick={() => setShowDMs(!showDMs)}
          >
            {showDMs ? (
              <div className="size-4 relative left-[2px] rounded-sm flex items-center justify-center">
                <DownArrowIcon />
              </div>
            ) : (
              <div className="size-4 relative left-[2px] rounded-sm flex items-center justify-center">
                <UpArrowIcon />
              </div>
            )}
          </div>
          <div className="relative">
            <button className="flex items-center gap-1 group text-dark-900 p-1 hover:bg-[#dadadab0] dark:hover:bg-[#2A282E] text-sm sm:text-base leading-[100%] dark:text-[#969598] hover:rounded-sm duration-300 cursor-pointer">
              Direct messages
              <IoIosArrowDown className="relative top-px group-hover:opacity-100 duration-300 opacity-0" />
            </button>
          </div>
        </div>
        {showDMs && (
          <div className="space-y-2">
            {directMessages?.map((p, index) =>
              p?.participants?.map((dm, idx) => {
                if (userInfo?._id === dm?.userId) {
                  return null;
                }

                const dmSlug = dm?.userDisplay?.name
                  ?.replace(/\s+/g, "-")
                  .toLowerCase();
                const isActive = location.pathname === `/home/dm/${dmSlug}`;

                const currentStatusText = dm?.userDisplay?.userCurrentStatus;

                const emoji = currentStatusText?.match(/\p{Emoji}/gu)?.[0];
                const statusText = currentStatusText
                  ?.replace(/\p{Emoji}/gu, "")
                  .trim();

                return (
                  <div
                    key={`${index}-${idx}`}
                    onClick={() => onMemberName(dm, p)}
                    className={`relative ml-[6px] flex mt-1 gap-2.5 w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg ${
                      isActive
                        ? "bg-[#353935] dark:bg-[#555658] !text-white"
                        : ""
                    }`}
                  >
                    <div className="inline-block relative">
                      {typingStatusInfo &&
                      typingStatusInfo?.isTyping &&
                      p?._id === typingStatusInfo?.dmId ? (
                        <div className="w-[18px] h-[15px]">
                          <ThreeDotLoader />
                        </div>
                      ) : (
                        <div className="w-[18px]">
                          {" "}
                          <img
                            width={16}
                            height={16}
                            className="text-[#D7C6DD] rounded-sm"
                            src={
                              dm?.userDisplay?.avatar
                                ? dm?.userDisplay?.avatar
                                : ProfileImg
                            }
                            alt="profile image"
                          />
                        </div>
                      )}

                      <div
                        className={`size-[6px] absolute -right-[0px] -bottom-[2px] border rounded-[2px] ${
                          dm?.userDisplay?.isActive
                            ? "bg-green-500"
                            : "bg-gray-400"
                        }`}
                      ></div>
                    </div>
                    <div className="flex items-center gap-1">
                      <div
                        className={`text-sm sm:text-base group-hover:text-white leading-[100%] capitalize flex-grow max-w-[160px] text-nowrap overflow-hidden text-ellipsis ${
                          isActive
                            ? "text-white"
                            : "text-dark-900 dark:text-[#969598]"
                        }`}
                      >
                        {dm?.userDisplay?.name}
                        {/* {!dm?.userDisplay?.guest && (
                          <span className="ml-1 text-[12px] leading-[100%] text-[#D7C6DD] dark:text-[#969598]">
                            (guest)
                          </span>
                        )} */}
                      </div>
                      <div className="h-[15px] group-hover:inline-block p-0">
                        <div className="relative h-[15px] flex group groupstatus">
                          <span className="text-[15px] h-[15px] -translate-y-1">
                            {emoji}
                          </span>
                          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 hidden tooltip">
                            <div className="bg-dark-900 border dark:!border-transparent dark:bg-[#1F2225] text-white text-sm rounded px-2 py-3 shadow-lg max-w-xs">
                              <div className="flex items-center flex-col justify-center">
                                {emoji}
                                <span className="text-white font-semibold text-nowrap text-xs">
                                  {statusText}
                                </span>
                              </div>
                              {/* <div className="text-[#616061] font-semibold text-nowrap text-xs">
                                Until tomorrow
                              </div> */}
                            </div>
                            <div className="w-3 h-3 bg-white hidden dark:block dark:bg-[#1F2225] rotate-45 mx-auto -mt-2" />
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Notification Badge */}
                    {dmUnreadCount && dmUnreadCount?.length > 0 ? (
                      dmUnreadCount?.map((unread, index) => {
                        if (isinDm && isinDm?._id === p?._id) {
                          return null;
                        }

                        const { dmId, unreadCount, senderId } = unread;

                        if (
                          dmId === p?._id &&
                          unreadCount > 0 &&
                          senderId !== workspaceProfileInfo?._id
                        ) {
                          return (
                            <NotificationBadge
                              key={index}
                              notifCount={unreadCount}
                            />
                          );
                        }

                        return (
                          <button
                            key={index}
                            onClick={(e) => {
                              e.stopPropagation();
                              onRemove(dm, p?._id);
                            }}
                            className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-[#D1d2d3] opacity-0 group-hover:opacity-100 cursor-pointer hover:opacity-75"
                            aria-label={`Remove ${dm?.userDisplay?.name} from chat`}
                            type="button"
                          >
                            <X className="stroke-3" size={14} />
                          </button>
                        );
                      })
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemove(dm, p?._id);
                        }}
                        className="absolute right-2 top-1/2 -translate-y-1/2 px-2 text-[#D1d2d3] opacity-0 group-hover:opacity-100 cursor-pointer hover:opacity-75"
                        aria-label={`Remove ${dm?.userDisplay?.name} from chat`}
                        type="button"
                      >
                        <X
                          className="stroke-3 group-hover:text-white"
                          size={14}
                        />
                      </button>
                    )}
                  </div>
                );
              })
            )}

            {workspaceInfo?.ownerId === userInfo?._id && (
              <div>
                <li
                  className="relative flex mt-1 ml-1 gap-[6px] w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg"
                  onClick={handleInvitePeople}
                >
                  <span className="bg-[#bcb8bc4d] dark:text-[#969598] group-hover:bg-white group-hover:text-dark-900 dark:bg-[#2A282E] text-dark-900 rounded-sm size-4 p-[1px] flex justify-center items-center">
                    <PlusIcon />
                  </span>
                  Invite people
                </li>
                {invitePeople && (
                  <InvitePeoples
                    invitePeople={invitePeople}
                    setInvitePeople={setInvitePeople}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DirectMessageOrChannles;
