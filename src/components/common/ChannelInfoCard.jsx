import React from "react";
import { FaLock, FaHashtag } from "react-icons/fa";
import { format } from "date-fns";

const ChannelInfoCard = ({ channel = {}, creator = {} }) => {
  // Default channel data with fallbacks
  const channelData = {
    name: channel.name || "channel-name",
    type: channel.type || "public",
    createdAt: channel.createdAt || new Date(),
    ...channel,
  };

  // Default creator data with fallbacks
  const creatorData = {
    name: creator.name || "User",
    ...creator,
  };

  // Format the creation date
  const formatDate = (date) => {
    if (!date) return "recently";
    try {
      const dateObj = typeof date === "string" ? new Date(date) : date;
      return format(dateObj, "MMMM do, yyyy");
    } catch (e) {
      return "recently";
    }
  };

  return (
    <div className="px-4 sm:px-5 pt-1 pb-4 sm:pb-6 mb-4 bg-white dark:bg-[#191B1E] text-gray-800 dark:text-white  ">
      <div className="flex justify-center">
        <div className="w-full">
          {/* Channel information */}
          <div className="flex items-center mb-2">
            {/* <div className="mr-4 flex items-center justify-center w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-lg">
              {channelData.type === 'private' ? (
                <FaLock className="text-gray-500 dark:text-gray-400 text-2xl" />
              ) : (
                <FaHashtag className="text-gray-500 dark:text-gray-400 text-2xl" />
              )}
            </div> */}

            <div>
              <div className="flex items-center">
                <h2 className="text-base font-medium text-gray-900 dark:text-white flex items-center">
                  {channelData.type === "private" ? (
                    <FaLock className="inline-block mr-2 text-sm" />
                  ) : (
                    <span className="mr-1">#</span>
                  )}
                  {channelData.name}
                </h2>
              </div>
            </div>
          </div>

          {/* Creation information */}
          <p className="text-base text-gray-600 dark:text-gray-200 mb-4">
            <strong className="font-bold text-dark-900 dark:text-gray-300 capitalize">
              {creatorData.name}
            </strong>{" "}
            created this channel on {formatDate(channelData.createdAt)}. This is
            the very beginning of the{" "}
            <span className="font-bold text-dark-900 dark:text-gray-300">
              {channelData.type === "private" ? (
                <FaLock className="inline-block relative -top-0.5 mr-1.5 text-sm" />
              ) : (
                <span className="mr-1">#</span>
              )}
              {channelData.name}
            </span>{" "}
            channel.
          </p>

          {/* View Details button */}
          <div>
            {/* <button 
              
              className="border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white px-6 py-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors font-medium text-sm"
            >
              View Details
            </button> */}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChannelInfoCard;
