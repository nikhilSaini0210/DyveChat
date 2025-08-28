import React, { useState } from "react";
import { IoIosArrowForward } from "react-icons/io";
import EditChannelSettings from "./EditChannelSettings";
import { motion, AnimatePresence } from "framer-motion";
import { useSelector } from "react-redux";
import { user } from "../../store/auth/slice";

const DirectMessagesDotsModal = ({
  setChannelDelete,
  channelData,
  setShowProfileModal,
  setThreadsMessage,
}) => {
  const [editSetting, setEditSetting] = useState(false);
  const [initialEditTab, setInitialEditTab] = useState("about");
  const { userInfo } = useSelector(user);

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
          className="absolute top-10 right-4 overflow-hidden bg-[#F8F8F8] shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] dark:bg-[#222529] dark:!border-[#382C3B] border rounded-md !z-50 w-[250px] sm:w-[300px] text-sm"
        >
          <div>
            <button
              onClick={() => handleEditSetting("about")}
              className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
            >
              Open Channel Details
            </button>
            {/* <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Open in home
            </button> */}
          </div>

          {/* <div>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Edit notifications
            </button>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Star Channel
            </button>
          </div>
          <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />
          <div> */}
          {/* <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Add template to channel
            </button>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Add a workflow
            </button> */}
          {userInfo?._id === channelData?.createdBy?.userId && (
            <>
              <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />
              <button
                onClick={() => handleEditSetting("settings")}
                className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
              >
                Edit settings
              </button>
            </>
          )}

          {/* </div> */}
          {/* <hr className="border-t border-[#dcdcdc] dark:border-dark-600" /> */}
          {/* <div className="py-1.5 sm:py-2">
            <div className="flex justify-between items-center lg:px-6 px-4 py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              <span>Copy</span>
              <IoIosArrowForward className="font-normal" />
            </div>
            <button className="w-full text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
              Search in channels
            </button>
          </div> */}
          {/* <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />
        <div>
          <button className="w-full text-[#E01E5A] text-left py-1.5 sm:py-2 lg:px-6 px-4 hover:bg-[#E01E5A] hover:text-white duration-300 cursor-pointer text-sm">
            Leave Channel
          </button>
        </div> */}

          {editSetting && (
            <EditChannelSettings
              setShowProfileModal={setShowProfileModal}
              setEditSetting={setEditSetting}
              editSetting={editSetting}
              channelData={channelData}
              setThreadsMessage={setThreadsMessage}
              setChannelDelete={setChannelDelete}
              initialTab={initialEditTab}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default DirectMessagesDotsModal;
