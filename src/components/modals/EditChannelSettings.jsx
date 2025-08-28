import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Archive,
  CircleHelp,
  Copy,
  Headphones,
  Link,
  Lock,
  LockIcon,
  Search,
  Star,
  Trash2,
  UserRoundPlus,
  X,
  Filter,
} from "lucide-react";
import CustomDropdown from "./CustomDropdown";
import { MdNotifications } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import {
  archiveChannel,
  deleteChannel,
  fetchAllChannelMembers,
  removeFromChannelt,
} from "../../store/channels/actions";
import { user } from "../../store/auth/slice";
import ProfileImg from "../../assets/images/png/profile.png";
import AddPeopleInChannel from "./AddPeopleInChannel";
import {
  clearFetchMembers,
  getAllChannelsMembers,
  removeFromChannel,
} from "../../store/channels/channelMembersSlice";
import { fetchAllMembersInWorkspace } from "../../store/workspace/actions";
import EditChannelName from "./EditChannelName";
import EditChannelTopic from "./EditChannelTopic";
import EditChannelDescription from "./EditChannelDescription";
import DeleteChannel from "./DeleteChannel";
import { formattedDate } from "../../utilis/dateFormatted";
import ChangeChannelTypeModal from "./ChangeChannelTypeModal";
import {
  userProfileStart,
  userProfileSuccess,
} from "../../store/workspaceProfile/userProfileSlice";
import {
  myChannels,
  resetFetchChannels,
  startArchive,
  startDeleteChannel,
} from "../../store/channels/mychannelsSlice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import SpinLoader from "../common/Loader/SpinLoader";
import { wsMembers } from "../../store/workspace/workspaceMembersSlice";

const EditChannelSettings = ({
  setEditSetting,
  editSetting,
  channelData,
  setChannelDelete,
  setThreadsMessage,
  setShowProfileModal,
  initialTab = "about", // Default to "about" tab but allow override
}) => {
  const modalVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const [activeTab, setActiveTab] = useState("about");
  const [copied, setCopied] = useState(false);
  const [addPeople, setAddPeople] = useState(false);
  const [role, setRole] = useState("Channel owner");
  const dispatch = useDispatch();
  const { userInfo } = useSelector(user);
  const { members, rfcLoading } = useSelector(getAllChannelsMembers);
  const [editChannel, setEditChannel] = useState(false);
  const [editDesc, setEditDesc] = useState(false);
  const [editTopic, setEditTopic] = useState(false);
  const [leaveChannel, setleaveChannel] = useState(false);
  const [searchMember, setSearchMember] = useState("");
  const [filteredMembers, setFilterMembers] = useState([]);
  const [isSearcTerm, setIsSearchTerm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [memberFilter, setMemberFilter] = useState("");
  const [showChangeTypeModal, setShowChangeTypeModal] = useState(false);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { role: workspaceRole } = workspaceProfileInfo || {};
  const isOwner = workspaceRole === "owner" || workspaceRole === "admin";
  const { isArchiveLoading, dcLoading } = useSelector(myChannels);
  const { workspaceMembers } = useSelector(wsMembers);
  const [delId, setIsRemove] = useState(null);

  const onSearchMember = (e) => {
    const v = e.target.value;
    setSearchMember(v);
    if (members) {
      setIsSearchTerm(true);
      const sm = members?.members?.filter((workspaceMember) =>
        workspaceMember?.userDisplay?.name
          .toLowerCase()
          .includes(v.toLowerCase())
      );

      setFilterMembers(sm);
    }
  };

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setSearchMember(member?.userDisplay?.name);
    setIsSearchTerm(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(channelData?._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleChannelDelete = () => {
    if (channelData) {
      dispatch(startDeleteChannel());
      const data = {
        channelId: channelData?._id,
        workspaceId: channelData?.workspaceId,
      };
      dispatch(deleteChannel(data));
    }
  };

  const handleChannelArchive = () => {
    if (channelData) {
      dispatch(startArchive(true));
      const data = {
        channelId: channelData?._id,
        workspaceId: channelData?.workspaceId,
        isNaviagte: true,
      };
      dispatch(archiveChannel(data));
    }
  };

  const handleAddPeople = () => {
    dispatch(clearFetchMembers());
    setAddPeople(true);
  };
  const handleChangeChannelType = () => {
    setShowChangeTypeModal(true);
    dispatch(resetFetchChannels());
  };

  const editChannelName = () => {
    setEditChannel(true);
  };

  const editChannelTopic = () => {
    setEditTopic(true);
  };

  const editChannelDesc = () => {
    setEditDesc(true);
  };

  const handleLeaveChannel = () => {
    setleaveChannel(true);
    dispatch(clearFetchMembers());
  };

  const onRemoveFromChannel = (member) => {
    if (member) {
      // console.log("sdfgdf", member);
      dispatch(removeFromChannel());
      setIsRemove(member?._id);
      dispatch(
        removeFromChannelt({
          workspaceId: member?.workspaceId,
          channelId: member?.channelId,
          userId: member?.userId,
        })
      );
    }
  };

  const isAdminOrOwner =
    channelData?.membership?.role === "owner" ||
    channelData?.membership?.role === "admin";

  useEffect(() => {
    if (members && members?.members?.length > 0) {
      setFilterMembers(members?.members);
      // console.log(members?.members);
    }
  }, [members]);

  const filterMemberDropDown = () => {
    switch (memberFilter) {
      case "Everyone":
        if (members && members?.members?.length > 0) {
          setFilterMembers(members?.members);
        }
        break;

      case "Channel Managers":
        if (members && members?.members?.length > 0) {
          setFilterMembers(
            members?.members.filter((member) => member.role === "owner")
          );
        }
        break;

      case "Members":
        if (members && members?.members?.length > 0) {
          setFilterMembers(
            members?.members.filter((member) => member.role === "member")
          );
        }
        break;

      case "Guests":
        if (members && members?.members?.length > 0) {
          setFilterMembers(
            members?.members.filter((member) => member.role === "guest")
          );
        }
        break;

      default:
        setFilterMembers([]);
        break;
    }
  };

  useEffect(() => {
    if (memberFilter !== "") {
      // console.log(memberFilter);
      filterMemberDropDown();
    }
  }, [memberFilter]);

  useEffect(() => {
    if (!rfcLoading) {
      setIsRemove(null);
    }
  }, [rfcLoading]);

  useEffect(() => {
    if (channelData) {
      const channelId = channelData?._id;
      dispatch(fetchAllChannelMembers(channelId));
      // dispatch(fetchAllMembersInWorkspace({ workspaceId }));
    }
  }, [channelData, dispatch]);

  useEffect(() => {
    if (channelData && !workspaceMembers) {
      const workspaceId = channelData?.workspaceId;
      dispatch(fetchAllMembersInWorkspace({ workspaceId }));
    }
  }, [channelData, dispatch, workspaceMembers]);

  // console.log("filteredMembers", filteredMembers);

  return (
    <AnimatePresence>
      <div className="fixed top-0 left-0 p-6 w-full h-screen z-[60] flex items-center justify-center">
        {/* OVERLAY */}
        <motion.div
          className="absolute top-0 left-0 bg-black opacity-50 w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setEditSetting(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className={`overflow-hidden pb-6 md:pb-16 relative z-[61] dark:bg-[#1A1D21] rounded-md max-lg:w-full lg:max-w-[580px] w-full max-h-[690px] h-full bg-[#F8F8F8]`}
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <div className="sticky top-0 bg-white dark:bg-[#1A1D21] h-fit z-40">
            <div className="flex pt-2.5 lg:pt-5 items-center justify-between px-3 sm:px-5 lg:px-7">
              <div className="flex items-center gap-1.5 text-lg md:text-xl lg:text-[22px] text-dark-900 dark:text-[#D1D2D3] font-bold">
                {channelData?.type === "private" ? (
                  <LockIcon className="size-4" />
                ) : (
                  "# "
                )}
                {channelData?.name}
              </div>
              <X
                className="max-sm:size-6 cross-hover-effect cursor-pointer"
                onClick={() => setEditSetting(false)}
              />
            </div>
            <div className="flex items-center gap-2 px-3 sm:px-5 lg:px-7 mt-2">
              {/* <div className="w-10 h-7 border rounded-md flex items-center justify-center">
                <Star width={15} height={18} />
              </div> */}
              {/* <div className="max-w-[143px] w-full h-7 border gap-2 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                <MdNotifications className="text-sm" width={15} height={18} />
                Edit notification
              </div> */}
              {/* <div className="max-w-[88px] w-full h-7 border gap-2 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                <Headphones className="text-sm" width={15} height={18} />
                Huddles
              </div> */}
            </div>
            <div className="tabs flex shadow-[inset_0_-1px_0_0_#5e5d6021] gap-6 px-3 sm:px-5 lg:px-7 mt-3">
              {["about", "members", "settings"].map((tab) => {
                if (!isAdminOrOwner && tab === "settings") {
                  return null;
                }
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={
                      activeTab === tab
                        ? "text-[13px] leading-[142%] dark:text-[#B9BABD] font-bold text-[#454447] pb-1.5  cursor-pointer border-b-2 border-b-[#1264a3]"
                        : "text-[13px] !border-transparent leading-[142%] font-bold dark:text-[#B9BABD] text-[#454447] pb-1.5 border-b-2 cursor-pointer"
                    }
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>
          <div className={`hide-scrollbar tab-content pt-4 overflow-y-scroll h-[calc(100vh-165px)] scrollbar`}>
            {activeTab === "about" && (
              <div className="w-full px-3 sm:px-5 lg:px-7">
                <div className="px-3 sm:px-4 flex py-5 rounded-xl bg-white dark:bg-[#1A1D21] border hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                  <div className="flex justify-between w-full">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Channel name
                      </h2>
                      <div className="flex items-center gap-1 text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        {channelData?.type === "private" ? (
                          <LockIcon className="size-4" />
                        ) : (
                          "# "
                        )}
                        {channelData?.name}
                      </div>
                    </div>
                    <span
                      className="font-bold cursor-pointer text-[#1264a3] text-[13px] leading-[142%]"
                      onClick={editChannelName}
                    >
                      Edit
                    </span>
                  </div>
                </div>
                <div className="mt-4 rounded-xl bg-white dark:bg-[rgb(26,29,33)] border overflow-hidden">
                  <div className="flex justify-between px-3 sm:px-4 w-full py-4 hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Topic
                      </h2>
                      <div className="flex font-medium items-center gap-1 text-[#1d1c1db3] dark:text-[#ADAEAF] text-sm leading-[142%]">
                        {channelData?.topic === ""
                          ? "Add a topic"
                          : channelData?.topic}
                      </div>
                    </div>
                    <span
                      className="font-bold cursor-pointer text-[#1264a3] text-[13px] leading-[142%]"
                      onClick={editChannelTopic}
                    >
                      Edit
                    </span>
                  </div>
                  <div className="flex justify-between px-3 sm:px-4 w-full py-4 border-t hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Description
                      </h2>
                      <div className="flex font-medium items-center gap-1 text-[#1d1c1db3] dark:text-[#ADAEAF] text-sm leading-[142%]">
                        {channelData?.description === ""
                          ? "Add a description"
                          : channelData?.description}
                      </div>
                    </div>
                    <span
                      className="font-bold cursor-pointer text-[#1264a3] text-[13px] leading-[142%]"
                      onClick={editChannelDesc}
                    >
                      Edit
                    </span>
                  </div>
                  <div className="flex justify-between px-3 sm:px-4 w-full py-4 border-t hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Created by
                      </h2>
                      <div className="flex font-medium items-center gap-1 text-[#1d1c1db3] dark:text-[#ADAEAF] text-sm leading-[142%]">
                        {channelData?.createdBy?.name} on{" "}
                        {formattedDate(channelData?.createdAt)}
                      </div>
                    </div>
                  </div>
                  {!isOwner && (
                    <div
                      className="flex justify-between px-3 sm:px-4 w-full py-4 border-t hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300"
                      onClick={handleLeaveChannel}
                    >
                      <div>
                        <h2 className="font-semibold text-[#E01E5A] text-[13px] sm:text-[15px] leading-[142%]">
                          Leave Channel
                        </h2>
                      </div>
                    </div>
                  )}
                </div>
                <div className="mt-4 px-3 sm:px-4 flex py-5 rounded-xl bg-white dark:bg-[#1A1D21] border">
                  <div className="flex justify-between w-full">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Files
                      </h2>
                      <div className="flex mt-1 items-center gap-1 text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        There aren't any files to see here right now. But there
                        could be — drag and drop any file into the message pane
                        to add it to this conversation.
                      </div>
                    </div>
                  </div>
                </div>
                <div className="relative w-fit flex items-center px-1 gap-1 mt-5 text-xs leading-[100%] text-[#1d1c1db3] dark:text-[#ADAEAF]">
                  Channel ID: {channelData?._id}
                  <Copy
                    className="size-3 cursor-pointer"
                    onClick={handleCopy}
                  />
                  {copied && (
                    <div className="absolute -top-6 -right-5 text-green-500 text-[10px] px-2 py-1 bg-white dark:bg-[#1A1D21] rounded shadow-sm animate-slideFade">
                      Copied!
                    </div>
                  )}
                </div>
              </div>
            )}
            {activeTab === "settings" && isAdminOrOwner && (
              <div className="w-full px-3 sm:px-5 lg:px-7">
                <div className="px-3 sm:px-4 flex py-5 rounded-xl bg-white dark:bg-[#1A1D21] border hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                  <div className="flex justify-between w-full">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Channel name
                      </h2>
                      <div className="flex items-center gap-1 text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        {channelData?.type === "private" ? (
                          <LockIcon className="size-4" />
                        ) : (
                          "# "
                        )}
                        {channelData?.name}
                      </div>
                    </div>
                    <span
                      onClick={editChannelName}
                      className="font-bold cursor-pointer text-[#1264a3] text-[13px] leading-[142%]"
                    >
                      Edit
                    </span>
                  </div>
                </div>
                {/* <div className="px-3 sm:px-4 mt-4 flex py-5 rounded-xl bg-white dark:bg-[#1A1D21] border hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                  <div className="w-full">
                    <div className="flex justify-between w-full">
                      <div>
                        <h2 className="font-semibold text-[#1d1c1db3] dark:text-[#ADAEAF] text-[13px] sm:text-[15px] leading-[142%]">
                          Huddles
                        </h2>
                        <div className="text-start text-[#1d1c1db3] dark:text-[#ADAEAF] text-xs sm:text-sm leading-[142%]">
                          Members can start and join huddles in this channel.{" "}
                          <span className="text-[#1264a3] text-nowrap hover:underline">
                            Learn more
                          </span>
                        </div>
                      </div>
                      <CircleHelp size={12} />
                    </div>
                    <div className="flex items-center gap-2 mt-4">
                      <div className="max-w-[112px] w-full h-7 border gap-2 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                        <Headphones
                          className="text-sm"
                          width={15}
                          height={18}
                        />
                        Start Huddle
                      </div>
                      <div className="max-w-[141px] w-full h-7 border gap-2 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                        <Link className="text-sm" width={15} height={18} />
                        Copy Huddle link
                      </div>
                    </div>
                  </div>
                </div> */}
                {/* <div className="px-3 sm:px-4 mt-4 flex py-5 rounded-xl bg-white dark:bg-[#1A1D21] border hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                  <div className="flex justify-between w-full">
                    <div className="w-full">
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Choose who can add, remove, and reorder tabs
                      </h2>
                      <div>
                        <select
                          value={role}
                          onChange={(e) => setRole(e.target.value)}
                          className="w-full mt-2.5 dark:bg-dark-900 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-[225px] focus:border-blue-500"
                        >
                          <option value="Everyone">Everyone</option>
                          <option value="Channel owner">Channel owner</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div> */}
                <div className="mt-4 rounded-xl bg-white dark:bg-[#1A1D21] border overflow-hidden">
                  <div
                    onClick={handleChangeChannelType}
                    className="w-full py-4 px-3 sm:px-4 hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300"
                  >
                    <div className="flex justify-between w-full">
                      <div>
                        <h2 className="flex items-center font-semibold text-[#1d1c1db3] dark:text-[#ADAEAF] text-[13px] sm:text-[15px] leading-[142%]">
                          {channelData?.type === "public" ? (
                            <spain className="mr-1">
                              <LockIcon className="size-4" />
                            </spain>
                          ) : (
                            "#"
                          )}{" "}
                          Change to a{" "}
                          {channelData?.type === "public"
                            ? "private"
                            : "public"}{" "}
                          channel
                        </h2>
                        <div className="flex items-center gap-1 text-[#1d1c1db3] dark:text-[#ADAEAF] text-sm leading-[142%]">
                          you don't have access to this
                        </div>
                      </div>
                      <CircleHelp size={12} />
                    </div>
                  </div>

                  {isOwner && (
                    <button
                      disabled={isArchiveLoading}
                      onClick={handleChannelArchive}
                      className={`flex justify-between px-3 sm:px-4 w-full py-4 border-t hover:bg-[#F6F6F6] dark:hover:bg-[#222529] ${
                        isArchiveLoading
                          ? "cursor-not-allowed"
                          : "cursor-pointer"
                      } duration-300`}
                    >
                      <div>
                        <h2 className="font-semibold text-[#E01E5A] flex items-center gap-2 text-[13px] sm:text-[15px] leading-[142%]">
                          {isArchiveLoading ? (
                            <div className="flex items-center gap-2">
                              <span className="loader inline-block w-4 h-4 border-2 border-t-2 border-t-transparent border-[#E01E5A] rounded-full animate-spin"></span>
                              Loading...
                            </div>
                          ) : (
                            <>
                              <Archive size={16} /> Archive Channel for everyone
                            </>
                          )}
                        </h2>
                      </div>
                    </button>
                  )}

                  {/* Delete Channel */}
                  {isOwner && (
                    <button
                      disabled={dcLoading}
                      onClick={handleChannelDelete}
                      className={`flex justify-between px-3 sm:px-4 w-full py-4 border-t hover:bg-[#F6F6F6] dark:hover:bg-[#222529] ${
                        dcLoading ? "cursor-not-allowed" : "cursor-pointer"
                      } duration-300`}
                    >
                      <div>
                        <h2 className="font-semibold text-[#E01E5A] flex items-center gap-2 text-[13px] sm:text-[15px] leading-[142%]">
                          {dcLoading ? (
                            <div className="flex items-center gap-2">
                              <span className="loader inline-block w-4 h-4 border-2 border-t-2 border-t-transparent border-[#E01E5A] rounded-full animate-spin"></span>
                              Loading...
                            </div>
                          ) : (
                            <>
                              <Trash2 size={16} /> Delete Channel
                            </>
                          )}
                        </h2>
                      </div>
                    </button>
                  )}
                </div>
              </div>
            )}
            {activeTab === "members" && (
              <div className="w-full">
                <div className="px-3 sm:px-5 lg:px-7">
                  <div className="flex flex-col md:flex-row gap-3 w-full">
                    {/* Search input */}
                    <div className="h-9 max-md:py-2 focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border flex gap-1.5 items-center px-2 rounded-lg flex-1 !border-[#797c8180]">
                      <Search className="size-4 text-gray-500 dark:text-gray-400" />
                      <input
                        className="w-full placeholder:text-[#7C7D81] font-medium outline-none border-none text-[13px] bg-transparent"
                        placeholder="Find members"
                        type="search"
                        value={searchMember}
                        onChange={(e) => onSearchMember(e)}
                      />
                    </div>

                    {/* Filter dropdown */}
                    <div className="h-9 focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border flex gap-1.5 items-center px-2 rounded-lg md:w-[40%] !border-[#797c8180]">
                      {/* <Filter size={16} className="min-w-4 text-gray-500 dark:text-gray-400" /> */}
                      <CustomDropdown
                        options={[
                          "Everyone",
                          "Channel Managers",
                          "Members",
                          "Guests",
                        ]}
                        selectedOption={memberFilter}
                        onSelect={setMemberFilter}
                        placeholder="Filter members"
                      />
                    </div>
                  </div>
                  {/* {searchMember && isSearcTerm && (
                    <div className="mt-2 bg-white border rounded-lg shadow-md max-h-40 overflow-y-auto">
                      {filteredMembers &&
                        filteredMembers?.length > 0 &&
                        filteredMembers?.map((member) => (
                          <div
                            key={member._id}
                            className="py-3 px-4 hover:bg-gray-100 dark:hover:bg-[#222529] cursor-pointer flex items-center gap-2"
                            onClick={() => handleSelectMember(member)}
                          >
                            <img
                              src={member.userDisplay.avatar || ProfileImg}
                              alt={member.userDisplay.name}
                              className="w-8 h-8 rounded-md"
                            />
                            <span className="text-black dark:text-white">
                              {member?.userDisplay?.name}
                            </span>
                          </div>
                        ))}
                      {filteredMembers.length === 0 && (
                        <div className="p-2 text-gray-500 dark:text-gray-400">
                          No members found
                        </div>
                      )}
                    </div>
                  )} */}
                </div>
                {isOwner && (
                  <div
                    className="flex mt-4 items-center gap-3 py-1.5 sm:py-3 dark:hover:bg-[#222529] hover:bg-[#F6F6F6] group duration-300 cursor-pointer px-3 sm:px-5 lg:px-7"
                    onClick={handleAddPeople}
                  >
                    <div className="sm:size-7 size-6 lg:size-9 flex justify-center items-center bg-[#1264a3] dark:bg-[#1A2A33] rounded-md">
                      <UserRoundPlus className="sm:size-4 size-3 lg:size-5 text-white dark:text-[#1D9BD1]" />
                    </div>
                    <h3 className="text-sm leading-[142%] text-dark-900 dark:text-white font-bold">
                      Add Member
                    </h3>
                  </div>
                )}
                {filteredMembers &&
                  filteredMembers.length > 0 &&
                  filteredMembers?.map((member, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between gap-3 py-1.5 sm:py-3 dark:hover:bg-[#222529] hover:bg-[#F6F6F6] group duration-300 cursor-pointer px-3 sm:px-5 lg:px-7"
                    >
                      <div
                        className="flex items-center gap-3"
                        onClick={() => {
                          dispatch(userProfileStart());
                          dispatch(userProfileSuccess(member));
                          setShowProfileModal(member);
                          setEditSetting(false);
                          setThreadsMessage(false)
                        }}>
                        <img
                          className="size-7 lg:size-9 rounded-md"
                          src={
                            member?.userDisplay?.avatar
                              ? member?.userDisplay?.avatar
                              : ProfileImg
                          }
                          alt="profile"
                        />
                        <h3 className="text-sm leading-[142%] text-dark-900 dark:text-white font-bold capitalize">
                          {member?.userDisplay?.name}
                        </h3>

                        {member?.userDisplay?.userCurrentStatus === "active" ? (
                          <div
                            className={`size-2.5 rounded-[2px] bg-green-500`}
                          />
                        ) : (
                          <div
                            className={`size-2.5 rounded-[2px] bg-red-500`}
                          />
                        )}
                      </div>
                      {member?.role === "owner" && (
                        <div className="bg-zinc-100 text-black dark:bg-zinc-800 dark:text-white px-4 md:py-2 py-1 rounded-full text-xs sm:text-sm">
                          Channel manager
                        </div>
                      )}
                      {isOwner && member?.role !== "owner" && (
                        <button
                          disabled={rfcLoading && delId === member?._id}
                          onClick={() => onRemoveFromChannel(member)}
                          className="bg-red-600 text-white dark:bg-red-600 dark:text-white px-4 md:py-2 py-1 rounded-full text-xs sm:text-sm"
                        >
                          {rfcLoading && delId === member?._id ? (
                            <SpinLoader />
                          ) : (
                            "Remove"
                          )}
                        </button>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
          {addPeople && (
            <AddPeopleInChannel
              setAddPeople={setAddPeople}
              channelData={channelData}
              setEditSetting={setEditSetting}
              setChannelDelete={setChannelDelete}
            />
          )}
          {editChannel && (
            <EditChannelName
              setEditChannel={setEditChannel}
              channelData={channelData}
            />
          )}
          {editTopic && (
            <EditChannelTopic
              setEditTopic={setEditTopic}
              channelData={channelData}
            />
          )}
          {editDesc && (
            <EditChannelDescription
              setEditDesc={setEditDesc}
              channelData={channelData}
            />
          )}
          {leaveChannel && (
            <DeleteChannel
              setleaveChannel={setleaveChannel}
              channelData={channelData}
              setEditSetting={setEditSetting}
              setChannelDelete={setChannelDelete}
              isNaviagte={true}
            />
          )}
          {showChangeTypeModal && (
            <ChangeChannelTypeModal
              isOpen={showChangeTypeModal}
              onClose={() => setShowChangeTypeModal(false)}
              channelData={channelData}
            />
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EditChannelSettings;
