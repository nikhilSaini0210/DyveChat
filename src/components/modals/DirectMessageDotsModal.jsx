import React, { useState } from "react";
import { IoIosArrowForward } from "react-icons/io";
import EditChannelSettings from "./EditChannelSettings";
import EditDirectMessagesSetting from "./EditDirectMessagesSetting";
import { motion, AnimatePresence } from "framer-motion";

const DirectMessageDotsModal = ({
  setChannelDelete,
  channelData,
  setShowProfileModal,
  dm,
}) => {
  const [editSetting, setEditSetting] = useState(false);
  const [initialEditTab, setInitialEditTab] = useState("about");

  const handleEditSetting = (initialTab = "about") => {
    setEditSetting(true);
    setInitialEditTab(initialTab);
  };

  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  return (
    <div>
      <div
        className="w-full fixed top-0 left-0 h-full"
        onClick={() => setChannelDelete(false)}
      ></div>
      <AnimatePresence>
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="absolute top-10 right-4 overflow-hidden bg-[#F8F8F8] shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] dark:bg-[#222529] dark:!border-[#382C3B] border !pb-1 rounded-md !z-50 w-[250px] sm:w-[300px] text-sm"
        >
          <div>
            <button
              onClick={() => handleEditSetting("about")}
              className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
            >
              Open conversational Details
            </button>
            <button
              className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
              onClick={() => {
                setShowProfileModal(true);
                setChannelDelete(false);
              }}
            >
              View full profile
            </button>
            {/* <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              open in home
            </button> */}
          </div>
          {/* <hr className="border-t border-[#dcdcdc] dark:border-dark-600" /> */}
          {/* <div>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Add to VIP
            </button>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Star conversation
            </button>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Move conversation
            </button>
          </div> */}
          {/* <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />
          <div>
            <div className="flex justify-between items-center lg:px-6 px-4 py-1.5 sm:py-2 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              <span>Copy</span>
              <IoIosArrowForward className="font-normal" />
            </div>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Search in conversation
            </button>
          </div> */}
          {editSetting && (
            <EditDirectMessagesSetting
              initialTab={initialEditTab}
              dm={dm}
              setEditSetting={setEditSetting}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default DirectMessageDotsModal;
