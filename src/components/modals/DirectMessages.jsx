import React, { useState } from "react";
import { SlArrowRight, SlArrowLeft } from "react-icons/sl";
import { FaRegEdit } from "react-icons/fa";
import ChannelPopup from "./ChannelPopup";

const DirectMessages = ({
  setShowChannelsFlow,
  handleCreateChannel,
  setChannelInput,
  setIsPrivateChannel,
  channelInput,
  directMessage,
  setAddChannels,
  setDirectMessage,
  addChannels,
  isPrivateChannel,
}) => {
  const [popup, setPopup] = useState();
  const [sortOption, setSortOption] = useState("Alphabetically");
  const [showAll, setShowAll] = useState(true);
  const [view, setView] = useState("menu");

  const handleAddChannelHere = () => {
    setPopup(true);
  };

  return (
    <div
      className={`${
        popup
          ? "fixed top-0 left-0 z-50 flex items-center justify-center"
          : "absolute top-0 left-0 z-50"
      } transition-opacity duration-300 w-full h-screen`}
    >
      {/* OVERLAY */}
      <div
        className={`${
          popup && "!bg-black opacity-60"
        }  z-[60] fixed top-0 left-0 w-full h-full`}
        onClick={() => setDirectMessage(false)}
      ></div>

      {/* MODAL CONTAINER */}
      <div
        className={`${popup && "w-[300px] md:w-[400px] left-0"} overflow-hidden relative z-[62] bg-white dark:bg-[#1A1D21] rounded-md w-[260px] top-2 -left-5`}
      >
        {/* CREATE CHANNEL */}
        {popup ? (
          <div className="pt-4 mx-auto !top-0 !relative overflow-hidden z-[52] bg-white dark:bg-[#1A1D21] rounded-md w-full">
            {/* Show in this section */}
            <div>
              <p className="text-xs px-4 font-medium dark:text-white text-gray-500 mb-1">
                Show in this section
              </p>
              <div
                className="flex items-center gap-2 p-2  px-3 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer"
                onClick={() => setShowAll(true)}
              >
                <span className="text-[#1264A3] dark:text-blue-500">
                  {showAll && "✓"}
                </span>
                <span
                  className={
                    showAll
                      ? "text-[#1264A3] dark:text-blue-50 group- font-semibold"
                      : ""
                  }
                >
                  All
                </span>
              </div>
              <div
                className="flex items-center gap-2 p-2 hover:bg-[#1264a3] group duration-300 cursor-pointer"
                onClick={() => setShowAll(false)}
              >
                <span className="text-[#1264A3] dark:text-blue-500 group-hover:!text-white">
                  {!showAll && "✓"}
                </span>
                <span
                  className={
                    !showAll
                      ? "text-[#1264A3] dark:text-blue-500 font-semibold group-hover:!text-white"
                      : ""
                  }
                >
                  Unreads only
                </span>
              </div>
            </div>

            <hr className="my-2 border-gray-300" />

            {/* Sort this section */}
            <div>
              <p className="text-xs px-4 font-medium dark:text-white text-gray-500 mb-1">
                Sort this section
              </p>
              {["Alphabetically", "By most recent", "Priority"].map(
                (option) => (
                  <div
                    key={option}
                    className="flex items-center gap-2 p-2 px-3 group hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer"
                    onClick={() => setSortOption(option)}
                  >
                    <span className="text-[#1264A3] dark:text-blue-500 group-hover:text-white">
                      {sortOption === option && "✓"}
                    </span>
                    <span
                      className={
                        sortOption === option
                          ? "text-[#1264A3] dark:text-blue-500 group-hover:text-white"
                          : ""
                      }
                    >
                      {option}
                    </span>
                  </div>
                )
              )}
            </div>

            <hr className="border-gray-300" />
            {/* Preferences link */}
            <button className="text-[#1264A3] dark:text-blue-500 py-3 hover:bg-[#1264a3] hover:text-white duration-300 text-start px-4 font-bold text-sm">
              Change these settings for all sections in Preferences
            </button>
          </div>
        ) : (
          <div className="bg-white dark:bg-[#222529] max-w-[300px] sm:max-w-[400px]">
            <div
              className="flex items-center justify-between text-sm dark:text-white text-dark-900 font-medium px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
              onClick={() => setView("create")}
            >
              Create <SlArrowRight className="text-xs" />
            </div>
            <div
              className="flex items-center border-t justify-between text-sm dark:text-white text-dark-900 font-medium px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
              onClick={() => setView("manage")}
            >
              Manage <SlArrowRight className="text-xs" />
            </div>
            {directMessage && (
              <div
                className="flex items-center border-t justify-between text-sm dark:text-white text-dark-900 font-medium px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
                onClick={handleAddChannelHere}
              >
                Show and sort{" "}
                <div className="flex items-center gap-2">
                  All <SlArrowRight className="text-xs m-0" />
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default DirectMessages;
