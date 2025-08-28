import React, { useState } from "react";
import { SiGooglemessages } from "react-icons/si";
import { RiStickyNoteAddLine } from "react-icons/ri";
import CanvasTabsImg from "../../assets/images/jpeg/evolution-of-work.jpg";
import { IoMdSend } from "react-icons/io";
import { IoIosArrowDown } from "react-icons/io";
import { ArrowDown } from "lucide-react";
import { FaLink } from "react-icons/fa";
import { RxCross1 } from "react-icons/rx";
import { motion } from "framer-motion";
import { FaLock } from "react-icons/fa";
import { useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import SpinLoader from "../common/Loader/SpinLoader";

const ChannelPopup = ({
  setShowPopup,
  setView,
  isPrivateChannel,
  setShowChannelsFlow,
  handleCreateChannel,
  setChannelInput,
  setIsPrivateChannel,
  channelInput,
}) => {
  const [activeTab, setActiveTab] = useState("Messages");
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { createLoading } = useSelector(myChannels);

  const privateChannel = () => {
    setIsPrivateChannel(true);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;

    let na = value.trimStart().replace(/ /g, "-").replace(/-+/g, "-");
    if (na.startsWith("-")) {
      na = na.substring(1);
    }
    setChannelInput(na);
  };

  const tabs = [
    {
      tabTitle: "Messages",
    },
  ];

  const modalVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  return (
    <motion.div
      variants={modalVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="relative z-[70] bg-white dark:bg-[#1A1D21] overflow-hidden max-md:h-[461px] !rounded-lg flex max-md:flex-col-reverse max-w-[948px] mx-auto w-full shadow-xl max-md:overflow-y-scroll scrollbar"
    >
      {/* LEFT SIDE */}
      <div className="md:w-[349px] ease-in-out transition-all md:border-r flex flex-col justify-between max-sm:py-3 p-4 lg:p-5">
        <div>
          <h2 className="md:text-lg font-bold mb-2 md:mb-4 text-dark-900 dark:text-white leading-[150%]">
            Channel details
          </h2>
          <label className="text-sm text-dark-900 dark:text-white font-bold">
            Channel name
          </label>
          <input
            type="text"
            value={channelInput}
            onChange={(e) => handleInputChange(e)}
            placeholder="# e.g. plan-budget"
            maxLength={80}
            className="w-full focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border !border-[#5e5d6073] px-3 mt-3 h-9 text-sm outline-none rounded-lg"
          />
          <p className="text-xs text-[#5e5d60] dark:text-white mt-1 mb-4">
            Channels are where conversations happen around a topic. Use a name
            that is easy to find and understand.
          </p>

          <fieldset>
            <legend className="text-sm text-dark-900 dark:text-white font-semibold mb-2">
              Visibility
            </legend>
            <div className="mb-2">
              <label
                className="flex items-center space-x-2"
                onClick={() => setIsPrivateChannel(false)}
              >
                <input type="radio" name="visibility" defaultChecked />
                <span className="text-sm cursor-pointer">
                  Public — anyone in <strong>{workspaceInfo?.name}</strong>
                </span>
              </label>
            </div>
            <div>
              <label
                className="flex items-baseline space-x-2"
                onClick={privateChannel}
              >
                <input type="radio" name="visibility" />
                <span className="text-sm cursor-pointer">
                  Private — only specific people <br />
                  <span className="text-xs text-[#5e5d60] dark:text-white">
                    Can only be viewed or joined by invitation
                  </span>
                </span>
              </label>
            </div>
          </fieldset>
        </div>
        <div className="py-3 mt-4 border-t">
          <button
            className="border px-6 cursor-pointer dark:bg-[#1280C4] bg-dark-900 text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 hover:bg-transparent dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 flex justify-center w-full"
            onClick={handleCreateChannel}
          >
            {createLoading ? <SpinLoader /> : "Create"}
          </button>
        </div>
      </div>
      {/* RIGHT SIDE */}
      <div className="flex-1 bg-[#F9EDFF] max-md:pb-10 p-4 lg:p-10 flex flex-col dark:bg-[#191B1E]">
        <div className="flex gap-2 justify-end items-center mb-3">
          {/* <button className="p-2 rounded-md dark:hover:bg-dark-700 group dark:bg-[#1A1D21] cursor-pointer duration-300">
            <FaLink className="text-[#5e5d60] dark:text-white" />
          </button> */}
          <button
            className="p-2 rounded-md dark:hover:bg-dark-700 dark:bg-[#1A1D21] cursor-pointer duration-300"
            onClick={() => {
              setShowChannelsFlow(false);
              setShowPopup(false);
            }}
          >
            <RxCross1 className="text-[#5e5d60] dark:text-white" />
          </button>
        </div>
        <div className="bg-white border dark:bg-[#1A1D21] py-3 sm:py-5 rounded-xl md:shadow-[0_25px_50px_-12px_#00000040]">
          <h3 className="text-[#5e5d60] dark:text-white text-lg font-bold px-3 sm:px-5">
            {isPrivateChannel ? (
              <>
                <FaLock className="inline mr-1 text-sm relative -top-px" />
                {channelInput || "channel-name"}
              </>
            ) : (
              `#  ${channelInput || "channel-name"}`
            )}
          </h3>
          {/* Tabs */}
          <div className="mt-3 border-b flex space-x-4 text-sm font-medium px-3 sm:px-5">
            {tabs.map((obj, index) => (
              <button
                key={index}
                onClick={() => setActiveTab(obj.tabTitle)}
                className={`flex items-center gap-2 pb-2 px-2 cursor-pointer ${
                  activeTab === obj.tabTitle
                    ? "text-white"
                    : "text-gray-600 hover dark:text-white:text-black"
                }`}
              >
                {obj.tabTitle === "Messages" && <SiGooglemessages />}
                {/* {obj.tabTitle === "Canvas" && <RiStickyNoteAddLine />} */}
                <span>{obj.tabTitle}</span>
              </button>
            ))}
          </div>
          {/* Preview Content */}
          <div className="flex-1 overflow-y-auto scrollbar  space-y-4">
            {activeTab === "Messages" && (
              <div className="h-[69px] overflow-hidden sm:h-[236px] sm:p-2 lg:p-5">
                <div className="bg-white dark:bg-[#1A1D21] p-4 rounded space-y-2 dark:opacity-20">
                  <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                  <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
                </div>
                <div className="bg-white dark:bg-[#1A1D21] p-4 rounded space-y-2 dark:opacity-20 mt-4 opacity-70 relative">
                  <div className="h-3 w-2/3 bg-gray-200 rounded"></div>
                  <div className="h-3 w-1/3 bg-gray-200 rounded"></div>
                  <div className="w-full h-9 bg-white dark:bg-[#1A1D21] opacity-50 absolute bottom-0 left-1/2 -translate-x-1/2"></div>
                </div>
                <div className="mt-5 flex items-center max-sm:px-4">
                  <div className="flex-1 h-10 bg-white dark:bg-[#1A1D21] opacity-65 rounded-md border flex items-center justify-between px-3 text-sm text-gray-500">
                    <div className="flex items-center justify-between max-sm:text-xs">
                      <div className="size-6 bg-gray-200 rounded-full mr-2 text-lg flex items-center justify-center">
                        +
                      </div>
                      Start typing a message...
                    </div>
                    <div className="flex items-center gap-2 h-full">
                      <div className="px-2 border-r">
                        <IoMdSend />
                      </div>
                      <IoIosArrowDown />
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* {activeTab === "Canvas" && (
            <div className="h-[236px] overflow-y-scroll scrollbar ">
              <img
                className="h-[120px] w-full object-cover object-center"
                height={120}
                src={CanvasTabsImg}
                alt="canvas img"
              />
              <div className="px-6 py-7">
                <h3 className="text-3xl font-bold leading-[121%] text-[#333333]">
                  Channel Overview
                </h3>
                <div className="mt-7">
                  <h5 className="font-bold text-lg leading-[150%] text-[#333333]">
                    📺 Channel summary
                  </h5>
                  <p className="mt-1 text-sm leading-[146%] text-[#8E8DA0]">
                    Add a summary of your channel
                  </p>
                </div>
                <div className="mt-5">
                  <h5 className="font-bold text-lg leading-[150%] text-[#333333]">
                    👥 The team
                  </h5>
                  <p className="mt-1 text-sm leading-[146%] text-[#8E8DA0]">
                    Use @ to add someone or + to insert a profile
                  </p>
                </div>
                <div className="mt-5">
                  <h5 className="font-bold text-lg leading-[150%] text-[#333333]">
                    📝 Upcoming topics
                  </h5>
                  <ul className="mt-1 list-disc text-sm leading-[146%] text-[#8E8DA0]">
                    Keep track of discussion points here
                  </ul>
                </div>
              </div>
            </div>
          )} */}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default ChannelPopup;
