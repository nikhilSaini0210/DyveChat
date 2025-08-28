import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowBigDown, Lock, X } from "lucide-react";
import MainProfileImg from "../../assets/images/png/main-profile-img.png";
import { CiCircleQuestion } from "react-icons/ci";
import { BsClockHistory } from "react-icons/bs";
import { PiDotsThreeVerticalBold } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { myChannels } from "../../store/channels/mychannelsSlice";
import CurrentTime from "../common/CurrentTime";
import { navigateTo } from "../../utilis/navigationRef";
import EditProfile from "./EditProfile";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import {
  setProfileUnsuccess,
  workspaceProfile,
} from "../../store/workspaceProfile/slice";
import SetAStatus from "./SetAStatus";

const ProfileModals = ({ setHistory, setShowProfile, showProfile }) => {
  const { channels } = useSelector(myChannels);
  const [editProfile, setEditProfile] = useState(false);
  const dispatch = useDispatch();
  const [status, setStatus] = useState(false);
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { workspaceProfileInfo, loading } = useSelector(workspaceProfile);
  // console.log("profileInfo", profileInfo);
  const modalVariants = {
    hidden: { opacity: 0, x: "100%" }, // Start off-screen to the right
    visible: { opacity: 1, x: 0 }, // Slide into view
    exit: { opacity: 0, x: "100%" }, // Slide out to the right
  };

  const onChannel = (channel) => {
    setShowProfile(false);
    navigateTo(`/home/channel/${channel}`);
  };

  const handleEdit = () => {
    dispatch(setProfileUnsuccess());
    setEditProfile(true);
  };

  const handleStatus = () => {
    setStatus(true);
  };

  return (
    <AnimatePresence>
      <div className="max-lg:fixed max-lg:right-0 max-lg:w-full max-lg:h-screen max-lg:top-0 border-l h-full z-50 flex items-center justify-end w-full">
        {/* OVERLAY */}
        <motion.div
          className="absolute top-0 left-0 max-lg:bg-black max-lg:opacity-50 w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setShowProfile(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="overflow-hidden lg:w-full h-full relative z-[52] shadow-lg bg-white dark:bg-[#1A1D21]"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          {editProfile ? (
            <>
              {/* EDIT PROFILE MODAL */}
              {editProfile && (
                <EditProfile
                  workspaceProfileInfo={workspaceProfileInfo}
                  editProfile={editProfile}
                  setEditProfile={setEditProfile}
                  loading={loading}
                />
              )}
            </>
          ) : (
            <div className="overflow-hidden h-full overflow-y-auto hidden-scrollbar relative z-[52] bg-white dark:bg-[#1A1D21] !w-full">
              <div className="flex items-center px-3 md:px-5 py-[10px] gap-3 w-full justify-between sticky top-0 z-50 bg-white dark:bg-[#1A1D21]">
                <p className="text-dark-900 dark:text-white text-sm font-bold">
                  Profile
                </p>
                <span
                  className="cursor-pointer"
                  onClick={() => setShowProfile(false)}
                >
                  <X className="cross-hover-effect" />
                </span>
              </div>
              <div className="px-3 md:px-5 pb-4">
                <div className="size-[200px] sm:size-[253px] mx-auto mt-2 rounded-lg overflow-hidden relative">
                  <img
                    className="w-full h-full"
                    src={
                      workspaceProfileInfo?.userDisplay?.avatar ??
                      MainProfileImg
                    }
                    alt="main profile image"
                  />
                  <div className="bg-[#1d1c1de6] w-full absolute bottom-0 left-0 h-9 flex items-center justify-between px-4">
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <p className="size-2 bg-white rounded-[2px]"></p>{" "}
                      {channels && channels.length > 1 && "Multi-Channel"}{" "}
                      {workspaceProfileInfo && workspaceProfileInfo?.role}
                    </div>
                    <CiCircleQuestion className="text-white font-bold text-lg" />
                  </div>
                </div>
                <div className="mt-3 flex justify-between items-center">
                  <h3 className="text-dark-900 dark:text-white font-bold text-lg lg:text-[22px] leading-[142%]">
                    {workspaceProfileInfo?.userDisplay?.name ?? "user"}
                  </h3>
                  <button
                    className="text-sm leading-[142%] text-[#1264a3] dark:text-[#0891f9] font-bold cursor-pointer"
                    onClick={handleEdit}
                  >
                    Edit
                  </button>
                </div>
                {/* <button className="text-sm leading-[142%] mt-2 sm:mt-4 text-[#1264a3] dark:text-[#0891f9] cursor-pointer flex items-center gap-2"><span className="text-xl">+</span> Add name pronunciation</button> */}
                <div className="text-sm leading-[142%] mt-2 sm:mt-4 text-dark-900 dark:text-white cursor-pointer flex items-center gap-2">
                  {workspaceProfileInfo?.userDisplay?.status === "active" ? (
                    <p className="size-2 bg-green-500 rounded-[2px]"></p>
                  ) : (
                    <p className="size-2 bg-red-500 rounded-[2px]"></p>
                  )}{" "}
                  {workspaceProfileInfo?.userDisplay?.status
                    ? workspaceProfileInfo?.userDisplay?.status
                        .charAt(0)
                        .toUpperCase() +
                      workspaceProfileInfo?.userDisplay?.status.slice(1)
                    : ""}
                </div>
                <div className="text-sm leading-[142%] mt-2 sm:mt-4 text-dark-900 dark:text-white cursor-pointer flex items-center gap-2">
                  <BsClockHistory className="text-black dark:text-white" />{" "}
                  <CurrentTime />
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <button
                    className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
                    onClick={handleStatus}
                  >
                    Set a status
                  </button>
                  {/* <button className="border flex items-center gap-1 text-dark-900 dark:text-white font-bold !border-[#5e5d6073] text-nowrap dark:!border-white h-9 px-2 lg:px-4 rounded-lg cursor-pointer">
                  View as <IoIosArrowDown />
                </button>
                <div className="h-9 w-9 rounded-lg flex items-center justify-center border !border-[#5e5d6073] dark:!border-white">
                  <PiDotsThreeVerticalBold className="text-black dark:text-white text-xl font-bold" />
                </div> */}
                </div>
                <div className="pt-4 mt-5 border-t dark:!border-t-white !border-t-[#5e5d6073] ">
                  <p className="text-[#1d1c1db3] dark:text-gray-400 text-xs font-bold">
                    Display name
                  </p>
                  <h3 className="text-dark-900 dark:text-white font-medium text-sm">
                    {workspaceProfileInfo?.userDisplay?.name ?? "user"}
                  </h3>
                  <p className="text-[#1d1c1db3] dark:text-gray-400 mt-3 text-xs font-bold">
                    Local Time
                  </p>
                  <CurrentTime />

                  <p className="text-[#1d1c1db3] dark:text-gray-400 mt-3 text-xs font-bold">
                    Invited by
                  </p>
                  <h3 className="py-px px-0.5 rounded-[2px] font-medium text-sm bg-[#1d9bd11a] text-[#1264a3] dark:text-[#0891f9] w-fit">
                    @{workspaceProfileInfo?.invitedByProfile?.name}
                  </h3>

                  {channels && channels.length > 0 && (
                    <p className="text-[#1d1c1db3] dark:text-gray-400 mt-3 text-xs font-bold">
                      Channels
                    </p>
                  )}
                  {channels &&
                    channels.length > 0 &&
                    channels.map((channel, index) => {
                      // if (channel?.name === "general") {
                      //   return null;
                      // }
                      const isPrivate = channel?.type === "private";
                      return (
                        <div
                          onClick={() => onChannel(channel?.name)}
                          key={index}
                          className="font-medium cursor-pointer mt-0.5 text-sm leading-[142%] text-[#1264a3] dark:text-[#0891f9] flex items-center gap-1"
                        >
                          {isPrivate ? (
                            <div className="w-3">
                              <Lock className="font-bold" size={12} />
                            </div>
                          ) : (
                            <p className="w-3">#</p>
                          )}
                          <p className="font-medium max-w-[236px] overflow-hidden text-nowrap text-ellipsis cursor-pointer mt-0.5 text-sm leading-[142%] text-[#1264a3] dark:text-[#0891f9]">
                            {channel?.name}
                          </p>
                        </div>
                      );
                    })}
                </div>
              </div>
            </div>
          )}
        </motion.div>
      </div>
      {status && <SetAStatus setStatus={setStatus} />}
    </AnimatePresence>
  );
};

export default ProfileModals;
