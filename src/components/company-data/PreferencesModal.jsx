import React, { useState } from "react";
import { motion, AnimatePresence, scale } from "framer-motion";
import { FaFacebookMessenger, FaHome } from "react-icons/fa";
import { IoNotifications } from "react-icons/io5";
import { MdAssistantNavigation, MdEdit } from "react-icons/md";
import { RiVipFill } from "react-icons/ri";
import PreferencesTabsData from "./PreferencesTabsData";
import { X } from "lucide-react";

const PreferencesModal = ({ setShowPreferencesModal, theme, toggleTheme }) => {
  const modalVariants = {
    hidden: { opacity: 0 }, // Start off-screen to the right
    visible: { opacity: 1 }, // Slide into view
    exit: { opacity: 0 }, // Slide out to the right
  };

  const [activeTab, setActiveTab] = useState("Appearence");
  const handleTabClick = (tabName) => {
    setActiveTab(tabName);
  };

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
          onClick={() => {
            setShowPreferencesModal(false);
          }}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="relative z-[61] dark:bg-[#1A1D21] overflow-y-auto rounded-md max-w-[650px] w-full !pr-0 bg-[#F8F8F8]"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
            <div>
              <div className="flex justify-between items-center p-3 sm:p-4 border-b border-b-[#dcdcdc]">
                <h3 className="text-[22px] text-[#1D1C1D] font-bold dark:text-white">
                  Preferences
                </h3>
                <button
                  onClick={() => setShowPreferencesModal(false)}
                  className="cursor-pointer dark:text-white text-[#1D1C1D]"
                >
                  <X className="cross-hover-effect" />
                </button>
              </div>
              <div className="space-y-4 p-3 sm:p-4 lg:p-6 gap-3 md:gap-5 md:flex">
                <div className="">
                  <div className="flex gap-2 lg:flex-col items-start w-full">
                    {/* <button
                      className={`text-start w-full max-sm:w-full max-lg:w-[162px] max-lg:text-sm dark:hover:bg-dark-600 flex items-center gap-2 text-[#1D1C1D] dark:text-white px-2 py-2 rounded-md cursor-pointer hover:bg-[#F8F8F8] duration-300 ${
                        activeTab === "Notification" &&
                        "bg-blue-700 text-white hover:bg-blue-700 duration-300"
                      }`}
                      onClick={() => handleTabClick("Notification")}
                    >
                      <IoNotifications />
                      Notification
                    </button>
                    <button
                      className={`text-start w-full max-sm:w-full max-lg:w-[162px] max-lg:text-sm dark:hover:bg-dark-600 flex items-center gap-2 text-[#1D1C1D] dark:text-white px-2 py-2 rounded-md cursor-pointer hover:bg-[#F8F8F8] duration-300 ${
                        activeTab === "VIP" &&
                        "bg-blue-700 text-white hover:bg-blue-700 duration-300"
                      }`}
                      onClick={() => handleTabClick("VIP")}
                    >
                      <RiVipFill />
                      VIP
                    </button>
                    <button
                      className={`text-start w-full max-sm:w-full max-lg:w-[162px] max-lg:text-sm dark:hover:bg-dark-600 flex items-center gap-2 text-[#1D1C1D] dark:text-white px-2 py-2 rounded-md cursor-pointer hover:bg-[#F8F8F8] duration-300 ${
                        activeTab === "Navigation" &&
                        "bg-blue-700 text-white hover:bg-blue-700 duration-300"
                      }`}
                      onClick={() => handleTabClick("Navigation")}
                    >
                      <MdAssistantNavigation />
                      Navigation
                    </button>
                    <button
                      className={`text-start w-full max-sm:w-full max-lg:w-[162px] max-lg:text-sm dark:hover:bg-dark-600 flex items-center gap-2 text-[#1D1C1D] dark:text-white px-2 py-2 rounded-md cursor-pointer hover:bg-[#F8F8F8] duration-300 ${
                        activeTab === "Home" &&
                        "bg-blue-700 text-white hover:bg-blue-700 duration-300"
                      }`}
                      onClick={() => handleTabClick("Home")}
                    >
                      <FaHome />
                      Home
                    </button> */}
                    <button
                      className={`max-lg:text-sm flex items-center gap-2 text-white dark:text-white cursor-pointer duration-300 font-bold px-2 py-1 rounded-md bg-[#1264a3] ${
                        activeTab === "Appearence" &&
                        ""
                      }`}
                      onClick={() => handleTabClick("Appearence")}
                    >
                      <MdEdit />
                      Appearence
                    </button>
                    {/* <button
                      className={`text-start w-full max-sm:w-full max-lg:w-[162px] max-lg:text-sm dark:hover:bg-dark-600 flex items-center gap-2 text-[#1D1C1D] dark:text-white px-2 py-2 rounded-md cursor-pointer hover:bg-[#F8F8F8] duration-300 ${
                        activeTab === "Messages & Media" &&
                        "bg-blue-700 text-white hover:bg-blue-700 duration-300"
                      }`}
                      onClick={() => handleTabClick("Messages & Media")}
                    >
                      <FaFacebookMessenger />
                      Messages & Media
                    </button> */}
                  </div>
                </div>
                {/* ALL ACTIVE TABS DATA OF PREFERENCE LIKE NOTIFICATION VIP APPEARENCE ETC */}
                <PreferencesTabsData
                  toggleTheme={toggleTheme}
                  theme={theme}
                  activeTab={activeTab}
                />
              </div>
            </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PreferencesModal;