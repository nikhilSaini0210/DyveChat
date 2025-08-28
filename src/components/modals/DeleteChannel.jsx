import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, scale } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import {
  getAllChannelsMembers,
  leaveChannelStart,
} from "../../store/channels/channelMembersSlice";
import { leaveChannel } from "../../store/channels/actions";
import SpinLoader from "../common/Loader/SpinLoader";
import { X } from "lucide-react";

const DeleteChannel = ({
  setleaveChannel,
  channelData,
  setEditSetting,
  setChannelDelete,
  isNaviagte,
}) => {
  const modalVariants = {
    hidden: { opacity: 0 }, // Start off-screen to the right
    visible: { opacity: 1 }, // Slide into view
    exit: { opacity: 0 }, // Slide out to the right
  };
  const dispatch = useDispatch();
  const { lcLoading, success } = useSelector(getAllChannelsMembers);

  const onLeaveChannel = () => {
    if (channelData) {
      dispatch(leaveChannelStart());
      dispatch(leaveChannel(channelData?.workspaceId, channelData?._id, isNaviagte));
    }
  };

  useEffect(() => {
    if (success) {
      if (setleaveChannel) {
        setleaveChannel(false);
      }
      if (setEditSetting) {
        setEditSetting(false);
      }
      if (setChannelDelete) {
        setChannelDelete(false);
      }
    }
  }, [success]);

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
          onClick={() => setleaveChannel(false)}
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
          {/* Modal Header */}
          <div className="pl-6 pr-5 py-5 flex justify-between items-start">
            <div className="text-lg font-bold text-black dark:text-white">
              Leave <span className="text-[#1D9BD1]">{channelData?.name}</span>
            </div>
            <button
              className="text-gray-500 cursor-pointer hover:text-gray-700 dark:hover:text-white"
              onClick={() => setleaveChannel(false)}
            >
              <X className="cross-hover-effect"/>
            </button>
          </div>

          {/* Modal Content */}
          <div className="px-3 sm:px-5 lg:px-7 text-sm  text-dark-900 dark:text-gray-300">
            <p className="mb-4">
              Archiving is useful if you don’t think you’ll need this channel
              any longer. Here’s what will happen when you archive this channel:
            </p>
            <ul className="list-disc pl-5 space-y-2">
              <li>No one will be able to send messages to it</li>
              <li>Apps installed in this channel will be disabled</li>
              <li>A message will be posted that you archived the channel</li>
            </ul>
            <p className="mt-4">
              Messages from archived channels will still show up in search and
              archives, the same way they do today. You can always unarchive an
              archived channel later, if you need it again.
            </p>
            <p className="mt-4 font-medium">
              Are you sure you want to leave{" "}
              <span className="text-[#1D9BD1]">{channelData?.name}</span>?
            </p>
          </div>

          {/* Modal Actions */}
          <div className="flex gap-4 px-3 sm:px-5 lg:px-7 mt-4 pb-6 justify-end w-full">
            <button
              className="border px-4 cursor-pointer hover:bg-[#EFEFEF] duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-[13px] sm:text-sm dark:hover:bg-transparent"
              onClick={() => setleaveChannel(false)}
            >
              Cancel
            </button>
            <button
              onClick={onLeaveChannel}
              className="bg-[#007A5A] hover:bg-transparent hover:border border cursor-pointer hover:!border-[#007A5A] duration-300 hover:text-black text-white dark:hover:text-white dark:text-white dark:hover:!border-white px-6 py-2 rounded-lg font-bold text-[13px] sm:text-sm"
            >
              {lcLoading ? <SpinLoader /> : "Yes, leave the channel"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DeleteChannel;
