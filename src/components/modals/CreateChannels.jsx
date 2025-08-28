import React, { useState } from "react";
import { SlArrowRight, SlArrowLeft } from "react-icons/sl";
import { FaRegEdit } from "react-icons/fa";
import ChannelPopup from "./ChannelPopup";

const CreateChannels = ({
  channelsFlow,
  setShowChannelsFlow,
  handleCreateChannel,
  setChannelInput,
  setIsPrivateChannel,
  channelInput,
  isPrivateChannel,
  directMessage,
  addChannels,
}) => {
  const [view, setView] = useState("menu");
  const handleBack = () => setView("menu");
  const [showAll, setShowAll] = useState(true);
  const [sortOption, setSortOption] = useState("Alphabetically");

  return (
    <div
      className={`absolute left-0 z-50 top-0 w-full flex items-center justify-center transition-opacity duration-300 ${
        channelsFlow
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }
      ${view === "create channel" && "fixed top-0 left-0 w-full h-screen p-6"}
      ${view === "show and short" && "fixed top-0 left-0 w-full h-screen"}
      ${view === "menu" && "!-left-4 !w-[265px]"}
      ${view === "create" && "!-left-4 !w-[265px]"}
      `}
    >
      {/* OVERLAY */}
      <div
        className={`
        ${view === "create channel" && "!bg-black opacity-60"} 
        ${view === "show and short" && "!bg-black opacity-60"}
         fixed top-0 left-0 bg-transparent w-full h-full`}
        onClick={() => {
          setShowChannelsFlow(false);
        }}
      ></div>

      {/* MODAL CONTAINER */}
      <div
        className={`overflow-hidden relative z-[52] bg-white shadow-xl dark:bg-[#1A1D21] rounded-md mt-2 mx-4 w-full
        ${view === "create channel" && "max-w-[968px] mx-auto !bg-transparent"}
        ${view === "menu" && "max-w-[300px] sm:max-w-[400px] !mx-0 w-full border dark:border-transparent"}
        ${view === "create" && "max-w-[400px] w-full !mx-0"}
        ${view === "manage" && "max-w-[400px] w-full mx-auto"}
        ${
          view === "show and short" &&
          "max-w-[400px] w-full mx-auto !top-0 !relative"
        }`}
      >
        {/* MAIN MENU */}
        {view === "menu" && (
          <div>
            <div
              className="flex items-center shadow-lg justify-between dark:bg-[#222529] text-sm dark:text-white text-dark-900 px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
              onClick={() => setView("create channel")}
            >
              Create Channel <SlArrowRight className="text-xs" />
            </div>
            {/* <div
              className="flex items-center border-t justify-between dark:bg-[#222529] text-sm dark:text-white text-dark-900 font-medium px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
              onClick={() => setView("manage")}
            >
              Manage <SlArrowRight className="text-xs" />
            </div> */}
          </div>
        )}

        {/* SHOW AND SORT */}
        {view === "show and short" && (
          <div className="pt-4 ">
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
        )}

        {/* CREATE CHANNEL */}
        {view === "create" && (
          <div>
            <div
              className="flex items-center shadow-lg justify-between dark:bg-[#222529] text-sm dark:text-white text-dark-900 px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer"
              onClick={() => setView("create channel")}
            >
              Create Channel <SlArrowRight className="text-xs" />
            </div>
            {/* <div className="flex items-center justify-between dark:bg-[#222529] group text-sm dark:text-white text-dark-900 px-4 py-3 hover:bg-[#1264A3] duration-300 hover:text-white cursor-pointer">
              <div>
                Create sidebar section{" "}
                <span className="!border-[#1264A3] group-hover:!border-white duration-300 group-hover:text-white border text-xs py-0.5 p-1 rounded-md text-[#1264A3] dark:text-blue-50">
                  PAID
                </span>{" "}
              </div>
              <FaRegEdit className="text-xs" />
            </div> */}
          </div>
        )}

        {/* CREATE CHANNEL POPUP */}
        {view === "create channel" && (
          <ChannelPopup
            isPrivateChannel={isPrivateChannel}
            channelInput={channelInput}
            setIsPrivateChannel={setIsPrivateChannel}
            setChannelInput={setChannelInput}
            handleCreateChannel={handleCreateChannel}
            setView={setView}
            setShowChannelsFlow={setShowChannelsFlow}
            setShowPopup={() => setView("")}
          />
        )}
      </div>
    </div>
  );
};

export default CreateChannels;
