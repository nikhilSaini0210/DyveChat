import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, scale } from "framer-motion";
import { Lock } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { updateChannel } from "../../store/channels/actions";
import {
  getChannel,
  resetSuccess,
  startUpdate,
} from "../../store/channels/channelSlice";
import SpinLoader from "../common/Loader/SpinLoader";
import { showNotification } from "../../service/Notification/notificationToast";

const EditChannelName = ({ setEditChannel, channelData }) => {
  const modalVariants = {
    hidden: { opacity: 0 }, // Start off-screen to the right
    visible: { opacity: 1 }, // Slide into view
    exit: { opacity: 0 }, // Slide out to the right
  };

  const [channelName, setChannelName] = useState("");
  const dispatch = useDispatch();
  const { updateLoading, success } = useSelector(getChannel);

  const handleInputChange = (e) => {
    const value = e.target.value;

    let na = value.trimStart().replace(/ /g, "-").replace(/-+/g, "-");
    if (na.startsWith("-")) {
      na = na.substring(1);
    }
    setChannelName(na);
  };

  const handleCreateChannel = () => {
    if (channelData) {
      dispatch(startUpdate());
      let trimmedName = channelName.trim();
      if (trimmedName.endsWith("-")) {
        trimmedName = trimmedName.slice(0, -1);
      }
      if (!trimmedName) {
        showNotification.error("Enter channel name like this plan-budget or planbudget");
        return;
      }

      setChannelName(trimmedName);

      const updatedData = {
        name: trimmedName,
        workspaceId: channelData?.workspaceId,
      };

      dispatch(updateChannel(updatedData, channelData?._id));
    }
  };

  useEffect(() => {
    if (success) {
      setEditChannel(false);
      dispatch(resetSuccess());
    }
  }, [dispatch, setEditChannel, success]);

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
          onClick={() => setEditChannel(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="overflow-hidden relative z-[61] dark:bg-[#1A1D21] rounded-md max-lg:w-full lg:max-w-[500px] w-full !pr-0 max-h-[85vh] overflow-y-scroll bg-[#F8F8F8] scrollbar"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <div className="px-3 sm:px-5 lg:px-7 py-4">
            {" "}
            <h2 className="text-dark-900 dark:text-white text-[13px] font-bold sm:text-[15px] md:text-lg leading-[142%]">
              Rename this channel
            </h2>
            {/* Modal Content */}
            <p className="font-semibold text-dark-900 dark:text-[#D1D2D3] text-[13px] sm:text-[15px] leading-[142%] mt-4">
              channel name
            </p>
            <div className="h-9 mt-2 focus-within:shadow-[0px_0px_1px_3px_#1264a3] duration-300 border flex gap-1.5 items-center px-2 rounded-lg w-full !border-[#797c8180]">
              {channelData?.type === "private" ? (
                <Lock className="size-4" />
              ) : (
                "# "
              )}
              <input
                className="w-full dark:placeholder:text-white placeholder:text-dark-700 font-medium outline-none border-none text-[13px]"
                placeholder={channelData?.name ?? "Channel name"}
                type="text"
                value={channelName}
                onChange={(e) => handleInputChange(e)}
              />
            </div>
            <p className="text-xs dark:text-[#9A9B9E] mt-1">
              Names must be lowercase, without spaces or periods, and can’t be
              longer than 80 characters.
            </p>
            {/* Action Buttons */}
            <div className="flex gap-4 mt-4 justify-end w-full">
              <button
                className="border px-4 cursor-pointer hover:bg-[#EFEFEF] duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-[13px] sm:text-sm dark:hover:bg-transparent"
                onClick={() => setEditChannel(false)}
              >
                Cancel
              </button>
              <button
                onClick={handleCreateChannel}
                className="bg-[#007A5A] hover:bg-transparent hover:border border cursor-pointer hover:!border-[#007A5A] duration-300 hover:text-black text-white dark:hover:text-white dark:text-white dark:hover:!border-white px-6 py-2 rounded-lg font-bold text-[13px] sm:text-sm"
              >
                {updateLoading ? <SpinLoader /> : "Save"}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EditChannelName;
