import React, { useState } from "react";
import HuddleControls from "./HuddleControls";
import ParticipantGrid from "./ParticipantGrid";
import HuddleTopBar from "./HuddleTopBar";
import { ChevronUp, Share2 } from "lucide-react";
import ThreadsMessage from "../modals/ThreadsMessage";
import ProfileImg from "../../assets/images/png/profile.png";
import { getChannel } from "../../store/channels/channelSlice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { useSelector } from "react-redux";
import "../../index.css";
import { liveHuddleStore } from "../../store/huddle/liveHuddleSlice";

const NewWindowContent = ({
  isSingle,
  handleOnClose,
  localParticipantId,
  isScreenSharing,
  localVideoStream,
  localScreenStream,
  isCameraOn,
  isMicOn,
  onScreenShareToggle,
  onCameraToggle,
  onMicToggle,
  remoteStreams,
}) => {
  const isExpanded = true;
  const [isThreadsOpen, setIsThreadsOpen] = useState(false);
  const [threadsMessageCssMd, setThreadsMessageCssMd] = useState(true);
  const [threadsMessageCss, setThreadsMessageCss] = useState(true);
  const { channel: channelData } = useSelector(getChannel);
  const [newWindowContent, setNewWindowContent] = useState(true);
  const { loading: wpLoading, workspaceProfileInfo } =
    useSelector(workspaceProfile);
  const [selectedThreadsMsg, setSelectedThreadsMsg] = useState("");
    const { channelId, huddleId, preParticipants, videoOn, micOn, participants } =
      useSelector(liveHuddleStore);

  const toggleThreadsDropdown = () => {
    setIsThreadsOpen(!isThreadsOpen);
  };

  return (
    <div
      className={`${
        isThreadsOpen && "hide-scrollbar overflow-y-scroll"
      } font-ui-sans overflow-hidden h-full flex flex-col`}
    >
      <div className="flex h-full dark:bg-dark-800 flex-col justify-between flex-grow relative">
        {/* HEADER */}
        <HuddleTopBar
          participantsLength={participants?.length}
          onMinimize={() => window.close()}
          onClose={handleOnClose}
          channelData={channelData}
        />
        {/* SCREEN SHARING BANNER */}
        {isScreenSharing && (
          <div className="bg-indigo-600 text-white text-center py-2 text-sm font-medium flex items-center justify-center gap-2
          dark:bg-indigo-700">
            <Share2 size={16} />
            Your screen is being shared
          </div>
        )}
        {/* PARTICIPANT GRID LAYOUT */}
        <ParticipantGrid
          isExpanded={isExpanded}
          isSingle={isSingle}
          isScreenSharing={isScreenSharing}
          localScreenStream={localScreenStream}
          threadsMessageCss={threadsMessageCss}
          threadsMessageCssMd={threadsMessageCssMd}
          isThreadsOpen={isThreadsOpen}
          toggleThreadsDropdown={toggleThreadsDropdown}
          channelData={channelData}
          isType={"channel"}
          newWindowContent={newWindowContent}
          selectedThreadsMsg={selectedThreadsMsg}
        />
        {/* HUDDLE CONTROL FOOTER */}
        <HuddleControls
          isExpanded={isExpanded}
          onClose={handleOnClose}
          onScreenShareToggle={onScreenShareToggle}
          isScreenSharing={isScreenSharing}
          setIsThreadsOpen={setIsThreadsOpen}
          onCameraToggle={onCameraToggle}
          isCameraOn={isCameraOn}
          onMicToggle={onMicToggle}
          isMicOn={isMicOn}
          participantCount={participants?.length}
          onThreadClick={toggleThreadsDropdown}
        />
        <div className={`${isThreadsOpen ? "fixed top-0 left-0 w-full z-50" : "relative"} md:!hidden`}>
          <div
            className={`transform transition-transform duration-500 ease-in-out ${
              isThreadsOpen ? "translate-y-0" : ""
            }`}
          >
            <div className="w-full flex justify-between bg-white dark:bg-dark-800">
              <button
                type="button"
                className={`inline-flex w-full font-sans cursor-pointer hover:bg-indigo-50 duration-300 justify-between items-center border-t border-t-gray-300 px-4 py-2 dark:bg-dark-800 bg-white text-sm font-medium text-gray-600 ${
                  isThreadsOpen && "border-b border-b-gray-300"
                }
                dark:hover:bg-dark-800 dark:border-t-gray-700 dark:bg-gray-800 dark:text-gray-300
                ${isThreadsOpen && "dark:border-b-gray-700"}`}
                id="threads-menu"
                aria-haspopup="true"
                aria-expanded={isThreadsOpen}
                onClick={toggleThreadsDropdown}
              >
                Threads
                <ChevronUp
                  className={`-mr-1 ml-2 h-4 w-4 transform transition-transform duration-500 ${
                    isThreadsOpen ? "rotate-0" : "rotate-180"
                  }`}
                />
              </button>
            </div>

            {/* Dropdown content */}
            <div
              className={`w-full overflow-hidden transition-all font-sans duration-500 ease-in-out ${
                isThreadsOpen
                  ? "opacity-100 h-[calc(100vh-32px)]"
                  : "opacity-0 max-h-0 pointer-events-none"
              }`}
              role="menu"
              aria-orientation="vertical"
              aria-labelledby="threads-menu"
            >
              <div className="font-sans h-full" role="none">
                <ThreadsMessage
                  userAvatar={ProfileImg}
                  threadsMessage={isThreadsOpen}
                  channelData={channelData}
                  workspaceProfileInfo={workspaceProfileInfo}
                  isType={"channel"}
                  setIsThreadsOpen={setIsThreadsOpen}
                  isThreadsOpen={isThreadsOpen}
                  threadsMessageCss={threadsMessageCss}
                  threadsMessageCssMd={threadsMessageCssMd}
                  selectedThreadsMsg={selectedThreadsMsg}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewWindowContent;