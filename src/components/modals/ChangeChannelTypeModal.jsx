import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, CircleAlert, Lock, Hash } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  myChannels,
  resetFetchChannels,
  startUpdateChannel,
} from "../../store/channels/mychannelsSlice";
import { updateChannel } from "../../store/channels/actions";

const ChangeChannelTypeModal = ({ isOpen, onClose, channelData }) => {
  const [selectedType, setSelectedType] = useState(
    channelData?.type || "public"
  );
  const dispatch = useDispatch();
  const { ucLoading: isLoading, success } = useSelector(myChannels);

  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  const handleSubmit = () => {
    if (selectedType) {
      dispatch(startUpdateChannel());
      const updatedData = {
        type: selectedType,
        workspaceId: channelData?.workspaceId,
      };

      dispatch(updateChannel(updatedData, channelData?._id));
    }
  };

  useEffect(() => {
    if (success) {
      onClose();
      dispatch(resetFetchChannels());
    }
  }, [dispatch, success]);

  // If the modal is not open, don't render anything
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
        {/* Overlay */}
        <motion.div
          className="absolute inset-0 bg-black/60"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-md bg-white dark:bg-[#1A1D21] rounded-lg overflow-hidden shadow-xl"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2 }}
        >
          {/* Header */}
          <div className="flex justify-between items-center px-4 py-3 border-b dark:border-[#2A282E]">
            <h3 className="text-lg font-semibold text-dark-900 dark:text-white">
              Change channel type
            </h3>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4">
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Changing the channel type affects who can access this channel and
              its content.
            </p>

            {/* Public option */}
            <div
              className={`flex items-start p-3 mb-3 border rounded-md cursor-pointer transition-colors ${
                selectedType === "public"
                  ? "border-[#1264a3] bg-[#eaf5fc] dark:bg-[#0C2D4A] dark:border-[#1D9BD1]"
                  : "border-gray-300 dark:border-[#2A282E] hover:bg-gray-50 dark:hover:bg-[#222529]"
              }`}
              onClick={() => setSelectedType("public")}
            >
              <div className="flex-shrink-0 mt-0.5">
                <Hash
                  size={20}
                  className="text-[#1264a3] dark:text-[#1D9BD1]"
                />
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  Public channel
                </h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  This channel can be found and joined by anyone in the
                  workspace.
                </p>
              </div>
              {selectedType === "public" && (
                <CheckCircle2
                  size={18}
                  className="ml-auto text-[#1264a3] dark:text-[#1D9BD1]"
                />
              )}
            </div>

            {/* Private option */}
            <div
              className={`flex items-start p-3 border rounded-md cursor-pointer transition-colors ${
                selectedType === "private"
                  ? "border-[#1264a3] bg-[#eaf5fc] dark:bg-[#0C2D4A] dark:border-[#1D9BD1]"
                  : "border-gray-300 dark:border-[#2A282E] hover:bg-gray-50 dark:hover:bg-[#222529]"
              }`}
              onClick={() => setSelectedType("private")}
            >
              <div className="flex-shrink-0 mt-0.5">
                <Lock
                  size={20}
                  className="text-[#1264a3] dark:text-[#1D9BD1]"
                />
              </div>
              <div className="ml-3">
                <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                  Private channel
                </h4>
                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                  This channel can only be joined by invitation. Only members
                  can view this channel.
                </p>
              </div>
              {selectedType === "private" && (
                <CheckCircle2
                  size={18}
                  className="ml-auto text-[#1264a3] dark:text-[#1D9BD1]"
                />
              )}
            </div>

            {/* Warning for private to public conversion */}
            {channelData?.type === "private" && selectedType === "public" && (
              <div className="mt-4 p-3 bg-yellow-50 dark:bg-[#3E2E0A] border border-yellow-200 dark:border-[#8D7B46] rounded-md flex">
                <CircleAlert
                  size={18}
                  className="text-yellow-600 dark:text-yellow-400 flex-shrink-0"
                />
                <p className="ml-2 text-xs text-yellow-700 dark:text-yellow-300">
                  Converting a private channel to public will make all messages
                  and files visible to everyone in the workspace.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end px-4 py-3 border-t dark:border-[#2A282E] bg-gray-50 dark:bg-[#1F2125]">
            <button
              type="button"
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white dark:bg-[#222529] dark:text-white border border-gray-300 dark:border-[#2A282E] rounded-md mr-2 hover:bg-gray-50 dark:hover:bg-[#2A282E]"
              onClick={onClose}
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="button"
              className={`px-4 py-2 text-sm font-medium text-white bg-[#1264a3] rounded-md hover:bg-[#0b5c97] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#1264a3] ${
                isLoading ? "opacity-75 cursor-not-allowed" : ""
              }`}
              onClick={handleSubmit}
              disabled={isLoading || selectedType === channelData?.type}
            >
              {isLoading ? "Updating..." : "Change channel type"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ChangeChannelTypeModal;
