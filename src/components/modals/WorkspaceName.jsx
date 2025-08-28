import React, { useState } from "react";
import { ChevronRight, LogOut, Smartphone } from "lucide-react";
import profileImg from "../../assets/images/png/profile.png";
import { IoIosArrowForward } from "react-icons/io";
import { BsSlack } from "react-icons/bs";
import { useDispatch, useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { deleteWorkSpace } from "../../store/workspace/actions";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { motion, AnimatePresence } from "framer-motion";
import { navigateTo } from "../../utilis/navigationRef";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import PreferencesModal from "../company-data/PreferencesModal";
import { logoutUser } from "../../store/auth/actions";
import { user } from "../../store/auth/slice";

const WorkspaceName = ({ setWorkspaceModal }) => {
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem("theme");
      return savedTheme || "dark";
    } catch (error) {
      console.warn("localStorage is not available:", error);
      return "dark";
    }
  });

    const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };
  const [open, setOpen] = useState(false);
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const {userInfo} = useSelector(user);
  const dispatch = useDispatch();
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);

  const onDeleteWorkspace = () => {
    dispatch(deleteWorkSpace(workspaceInfo?.slug));
    navigateTo("/home");
    dispatch(changeWorkspaceResets());
    setWorkspaceModal(false);
  };

  const handleSignOut = async () => {
    if (userInfo) {
      dispatch(logoutUser({ userId: userInfo._id }));
    }
  };
  
  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  return (
    <div
      className={`fixed top-0 left-0 h-screen w-full z-50 transition-opacity duration-300`}
    >
      {/* OVERLAY */}
      <div
        onClick={() => setWorkspaceModal(false)}
        className={`fixed top-0 left-0 w-full h-full`}
      ></div>

      {/* MODAL CONTAINER */}
      <AnimatePresence>
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute top-[140px] border left-5 md:top-24 md:left-20 z-[52] pt-4 pb-1 dark:bg-[#212428] bg-white max-w-[280px] rounded-md w-full"
        >
          <div className="relative text-left dark:bg-[#212428]">
            <div>
              <div className="pb-3 border-b px-4 flex items-center gap-3">
                <img
                  width={36}
                  height={36}
                  src={
                    workspaceInfo?.logo ? workspaceInfo?.logo?.url : profileImg
                  }
                  alt="profile image"
                  className="rounded-md"
                />
                <div>
                  <div className="font-semibold text-dark-900 dark:text-white text-sm leading-[100%]">
                    {workspaceInfo?.name}
                  </div>
                  <div className="text-xs text-gray-500">
                    {workspaceInfo?.name}.slack.com
                  </div>
                </div>
              </div>

              <div className="py-1 text-sm text-gray-800">
                {/* <button
                  className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-dark-900 dark:text-white text-sm"
                  onClick={() => {
                    setShowPreferencesModal(true);
                    setIsDropdownOpen(false);
                  }}
                >
                  Preferences
                </button> */}
                {/* <div className="flex justify-between items-center lg:px-6 px-4 py-1 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-sm text-dark-900 dark:text-white">
                  <span>Filter sidebar</span>
                  <IoIosArrowForward className="font-normal" />
                </div> */}
                {/* <button className="w-full px-5 md:px-7 text-[#5e5d60] dark:text-white dark:hover:bg-dark-900 text-[15px] text-left py-2 hover:bg-gray-100">
                  Leave channels
                  <span className="text-xs block text-[#5e5d60] dark:text-white dark:hover:bg-dark-900 max-w-[227px] whitespace-nowrap overflow-hidden text-ellipsis">
                    Looking fresh! No new recommendations…
                  </span>
                </button> */}
              </div>

              <div className="pb-1 text-sm text-gray-800">
                {/* <button className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-dark-900 dark:text-white text-sm">
                  Sign in on mobile
                </button> */}
                <button onClick={handleSignOut} className="w-full text-left py-1 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-dark-900 dark:text-white text-sm">
                  Sign out
                </button>
                {workspaceInfo?.createdBy?.userId ===
                  workspaceProfileInfo?.userId && (
                  <button
                    onClick={onDeleteWorkspace}
                    className="w-full text-left py-1 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-dark-900 dark:text-white text-sm"
                  >
                    Delete Workspace
                  </button>
                )}
                {/* <button className="text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:hover:bg-dark-600 text-dark-900 dark:text-white text-sm flex items-center justify-between w-full">
                  open the slack app
                  <BsSlack />
                </button> */}
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
      {/* Preferences Modal */}
      {showPreferencesModal && (
        <PreferencesModal
          setShowPreferencesModal={setShowPreferencesModal}
          theme={theme}
          toggleTheme={toggleTheme}
        />
      )}
    </div>
  );
};

export default WorkspaceName;
