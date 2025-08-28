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
  UserRoundPlusIcon,
  Clock,
} from "lucide-react";
import CustomDropdown from "./CustomDropdown";
import { MdNotifications } from "react-icons/md";
import { useDispatch, useSelector } from "react-redux";
import {
  archiveChannel,
  deleteChannel,
  fetchAllChannelMembers,
} from "../../store/channels/actions";
import { user } from "../../store/auth/slice";
import ProfileImg from "../../assets/images/png/profile.png";
import AddPeopleInChannel from "./AddPeopleInChannel";
import {
  clearFetchMembers,
  getAllChannelsMembers,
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
import CurrentTime from "../common/CurrentTime";

const EditDirectMessagesSetting = ({
  setEditSetting,
  editSetting,
  channelData,
  setChannelDelete,
  dm,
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
  const dispatch = useDispatch();
  const { members } = useSelector(getAllChannelsMembers);
  const [editChannel, setEditChannel] = useState(false);
  const [editDesc, setEditDesc] = useState(false);
  const [editTopic, setEditTopic] = useState(false);
  const [leaveChannel, setleaveChannel] = useState(false);
  const [searchMember, setSearchMember] = useState("");
  const [filteredMembers, setFilterMembers] = useState([]);
  const [isSearcTerm, setIsSearchTerm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [showChangeTypeModal, setShowChangeTypeModal] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(channelData?._id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const isAdminOrOwner =
    channelData?.membership?.role === "owner" ||
    channelData?.membership?.role === "admin";

  useEffect(() => {
    if (members && members?.members?.length > 0) {
      setFilterMembers(members?.members);
    }
  }, [members]);

  // useEffect(() => {
  //   if (channelData) {
  //     const channelId = channelData?._id;
  //     const workspaceId = channelData?.workspaceId;
  //     dispatch(fetchAllChannelMembers(channelId));
  //     dispatch(fetchAllMembersInWorkspace(workspaceId));
  //   }
  // }, [channelData, dispatch]);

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
          className="overflow-hidden pb-6 md:pb-16 relative z-[61] dark:bg-[#1A1D21] rounded-md max-lg:w-full lg:max-w-[580px] w-full !pr-0 max-h-[70vh] h-full bg-[#F8F8F8]"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <div className="sticky top-0 bg-white dark:bg-[#1A1D21] h-fit z-40">
            <div className="flex pt-2.5 lg:pt-5 justify-between px-3 sm:px-5 lg:px-7">
              <div className="flex capitalize items-center gap-3 text-lg md:text-xl lg:text-[22px] text-dark-900 dark:text-[#D1D2D3] font-bold">
                <img
                  className="md:size-16 size-12 rounded-md lg:size-[72px]"
                  src={
                    dm?.userDisplay?.avatar
                      ? dm?.userDisplay?.avatar
                      : ProfileImg
                  }
                  alt="profile image"
                />
                {dm?.userDisplay?.name}
              </div>
              <X
                className="max-sm:size-4 cross-hover-effect cursor-pointer"
                onClick={() => setEditSetting(false)}
              />
            </div>
            {/* <div className="flex items-center gap-2 px-3 sm:px-5 lg:px-7 mt-4">
              <div className="w-10 h-7 border rounded-md flex items-center justify-center">
                <Star width={15} height={18} />
              </div>
              <div className="max-w-[60px] w-full h-7 border gap-1 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                <MdNotifications className="text-sm" width={15} height={18} />
                Mute
              </div>
              <div className="max-w-[60px] w-full h-7 border gap-1 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                <UserRoundPlusIcon className="text-sm" width={15} height={18} />
                VIP
              </div>
              <div className="max-w-[88px] w-full h-7 border gap-2 rounded-md flex items-center justify-center text-[10px] sm:text-xs text-dark-900 dark:text-[#D1D2D3] font-semibold">
                <Headphones className="text-sm" width={15} height={18} />
                Huddle
              </div>
            </div> */}
            <div className="tabs flex shadow-[inset_0_-1px_0_0_#5e5d6021] gap-6 px-3 sm:px-5 lg:px-7 mt-3">
              {["about"].map((tab) => {
                if (!isAdminOrOwner && tab === "settings") {
                  return null;
                }
                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={
                      activeTab === tab
                        ? "text-[13px] pb-1.5 leading-[142%] dark:text-[#B9BABD] font-bold text-[#454447] cursor-pointer border-b-2 border-b-[#1264a3]"
                        : "text-[13px] leading-[142%] font-bold dark:text-[#B9BABD] text-[#454447] border-b-2 !border-transparent pb-1.5 cursor-pointer"
                    }
                  >
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="tab-content pt-4">
            {activeTab === "about" && (
              <div className="w-full px-3 sm:px-5 lg:px-7">
                <div className="mt-4 rounded-xl bg-white dark:bg-[rgb(26,29,33)] border overflow-hidden">
                  <div className="flex justify-between px-3 sm:px-4 w-full py-4 hover:bg-[#F6F6F6] dark:hover:bg-[#222529] cursor-pointer duration-300">
                    <div>
                      <h2 className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                        Bio
                      </h2>
                      <div className="flex font-medium items-center gap-1 text-[#1d1c1db3] dark:text-[#ADAEAF] text-sm leading-[142%]">
                        {dm?.userDisplay?.bio ?? "add a bio"}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-4 hover:bg-[#F6F6F6] dark:hover:bg-[#222529] duration-300 cursor-pointer px-3 sm:px-4 py-5 rounded-xl bg-white dark:bg-[#1A1D21] border">
                  <div className="flex items-center gap-1 text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%]">
                    <Clock size={16} /> <CurrentTime /> local time
                  </div>
                  <p
                    className="text-[#1264a3] leading-[100%] mt-3 font-semibold text-[15px]"
                    onClick={() => {
                      setShowProfileModal(true);
                      setEditSetting(false);
                    }}
                  >
                    View full profile
                  </p>
                </div>
                {!dm && (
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
                )}
              </div>
            )}
          </div>
          {addPeople && (
            <AddPeopleInChannel
              setAddPeople={setAddPeople}
              channelData={channelData}
              setEditSetting={setEditSetting}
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
          {leaveChannel && <DeleteChannel setleaveChannel={setleaveChannel} />}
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

export default EditDirectMessagesSetting;
