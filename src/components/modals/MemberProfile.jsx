import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Lock, Mail } from "lucide-react";
import { CiCircleQuestion } from "react-icons/ci";
import { BsClockHistory } from "react-icons/bs";
import { PiDotsThreeVerticalBold } from "react-icons/pi";
import { IoIosArrowDown } from "react-icons/io";
import CurrentTime from "../common/CurrentTime";
import MainProfileImg from "../../assets/images/png/main-profile-img.png";

const MemberProfile = ({
  member,
  channels = [],
  setShowMemberProfile,
  setShowProfileModal,
  userProfileData,
}) => {
  const modalVariants = {
    hidden: { opacity: 0, x: "100%" },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: "100%" },
  };

  const onChannelClick = (channelName) => {
    setShowMemberProfile(false);
    // Navigate to the channel (replace this with your navigation logic)
    window.location.href = `/home/channel/${channelName}`;
  };

  return (
    <AnimatePresence>
      <div className="w-full border-l max-xl:fixed max-xl:top-0 max-xl:left-0 h-screen max-xl:z-50 flex items-center justify-end xl:max-w-[360px]">
        <motion.div
          className="absolute top-0 left-0 max-xl:bg-black max-lg:opacity-50 w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setShowProfileModal(false)}
        />
        <motion.div
          className="pl-3 md:pl-5 overflow-hidden h-full md:pb-8 pb-6 lg:pb-16 relative z-[52] bg-white xl:w-full dark:bg-[#1A1D21]"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <div className="overflow-y-auto h-full pb-16 scrollbar">
            <div className="pr-3 md:pr-5">
              <div className="flex items-center py-[10px] justify-between sticky top-0 z-50 bg-white dark:bg-[#1A1D21]">
                <p className="text-dark-900 dark:text-white text-sm font-bold">
                  Profile
                </p>
                <span
                  className="cursor-pointer"
                  onClick={() => setShowProfileModal(false)}
                >
                  <X className="cross-hover-effect" />
                </span>
              </div>

              <div className="size-[200px] sm:size-[253px] mx-auto mt-2 rounded-lg overflow-hidden relative">
                <img
                  className="w-full h-full"
                  src={userProfileData?.userDisplay?.avatar || MainProfileImg}
                  alt="profile"
                />
                <div className="bg-[#1d1c1de6] w-full absolute bottom-0 left-0 h-9 flex items-center justify-between px-4">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <p className="size-2 bg-white rounded-[2px]" />
                    Member • {userProfileData?.role || "Member"}
                  </div>
                  <CiCircleQuestion className="text-white font-bold text-lg" />
                </div>
              </div>

              <h3 className="mt-3 text-dark-900 dark:text-white font-bold text-lg lg:text-[22px] leading-[142%] capitalize">
                {userProfileData?.userDisplay?.name ?? "User"}
              </h3>

              {/* <div className="text-sm leading-[142%] mt-2 sm:mt-4 text-dark-900 dark:text-white flex items-center gap-2">
                {userProfileData?.userDisplay?.status === "active" ? (
                  <p className="size-2 bg-green-500 rounded-[2px]" />
                ) : (
                  <p className="size-2 bg-red-500 rounded-[2px]" />
                )}
                {userProfileData?.userDisplay?.status?.charAt(0).toUpperCase() +
                  userProfileData?.userDisplay?.status?.slice(1)}
              </div> */}

              <div className="text-sm leading-[142%] mt-2 sm:mt-4 text-dark-900 dark:text-white flex items-center gap-2">
                <BsClockHistory className="text-black dark:text-white" />
                <CurrentTime /> local time
              </div>

              <div className="flex items-center gap-3 mt-3">
                <button
                  className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 dark:bg-[#1280C4] hover:text-dark-900 text-white duration-300 py-2 rounded-lg font-bold dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 w-full"
                  onClick={() => setShowProfileModal(false)}
                >
                  Message
                </button>
                {/* <div className="h-9 w-9 rounded-lg flex items-center justify-center border !border-[#5e5d6073] dark:!border-white">
                  <PiDotsThreeVerticalBold className="text-black dark:text-white text-xl font-bold" />
                </div> */}
              </div>

              <div className="pt-4 mt-5 border-t dark:!border-t-white !border-t-[#5e5d6073]">
                <p className="text-[#1d1c1db3] dark:text-gray-400 text-xs font-bold">
                  Contact information
                </p>
                <h3 className="text-dark-900 dark:text-white font-medium text-sm capitalize">
                  {userProfileData?.userDisplay?.name}
                </h3>
                <div>
                  <div className="flex items-start gap-3 mt-3">
                    <div className="dark:bg-[#222529] rounded-md flex items-center gap-1 w-fit">
                      <Mail className="size-3" />
                      <p className="text-[#1d1c1db3] leading-[100%] dark:text-gray-400 text-xs font-bold">
                        Email address
                      </p>
                    </div>
                  </div>
                  <span className="text-xs text-[#1264a3] leading-[100%] dark:text-blue-400">
                    {userProfileData?.userDisplay?.email}
                  </span>
                </div>
                {member?.invitedByProfile?.name && (
                  <>
                    <p className="text-[#1d1c1db3] dark:text-gray-400 mt-3 text-xs font-bold">
                      Invited by
                    </p>
                    <h3 className="py-px px-0.5 rounded-[2px] font-medium text-sm bg-[#1d9bd11a] text-[#1264a3] dark:text-[#0891f9] w-fit">
                      @{member?.invitedByProfile?.name}
                    </h3>
                  </>
                )}

                {channels?.length > 0 && (
                  <>
                    <p className="text-[#1d1c1db3] dark:text-gray-400 mt-3 text-xs font-bold">
                      Channels
                    </p>
                    {channels
                      .filter((ch) => ch.name !== "general")
                      .map((channel, index) => (
                        <h3
                          key={index}
                          onClick={() => onChannelClick(channel.name)}
                          className="font-medium cursor-pointer mt-0.5 text-sm leading-[142%] text-[#1264a3] dark:text-[#0891f9] flex items-center gap-1"
                        >
                          {channel.type === "private" ? (
                            <Lock size={14} />
                          ) : (
                            "#"
                          )}
                          {channel.name}
                        </h3>
                      ))}
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default MemberProfile;
