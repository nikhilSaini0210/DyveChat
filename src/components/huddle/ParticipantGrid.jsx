import React, { useRef, useEffect } from "react";
import {
  ChevronDown,
  ChevronUp,
  EllipsisVertical,
  Mic,
  Maximize2,
  Minimize2,
  Plus,
  ZoomIn,
  ZoomOut,
  Send,
  MicOff,
} from "lucide-react";
import ProfileImg from "../../assets/images/png/profile-employ-one.jpg";
import ThreadsMessage from "../modals/ThreadsMessage";
import ScreenShareDisplay from "./ScreenShareDisplay";
import InvitedBox from "../common/InvitedBox";
import { useSelector } from "react-redux";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { liveHuddleStore } from "../../store/huddle/liveHuddleSlice";
import UserView from "../common/LiveVideo/UserView";
// import { useWebRTCs } from "../../service/Webrtc/useWebRTCs";
import PeopleView from "../common/LiveVideo/PeopleView";
import { useWebRTCAdvanced } from "../../service/Webrtc/useWebRTCAdvanced";

// HANDLE THE VIDEO VIEW
export const VideoView = ({ stream, isLocal = false, isMain = false }) => {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [stream]);

  return (
    <video
      ref={videoRef}
      autoPlay
      playsInline
      muted={isLocal}
      className={`absolute inset-0 w-full h-full object-cover ${
        isMain ? "object-center" : "object-top"
      }`}
    />
  );
};

const ParticipantGrid = ({
  isExpanded,
  isSingle,
  localScreenStream,
  isScreenSharing,
  channelData,
  isThreadsOpen,
  setIsThreadsOpen,
  threadsMessageCss,
  newWindowContent,
  selectedThreadsMsg,
}) => {
  const { preParticipants, participants } = useSelector(liveHuddleStore);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { localStream, remoteStreamsRef } = useWebRTCAdvanced();

  // console.log(preParticipants);

  // CLASS USE WHEN DECREASE THEN ^
  const heightClass =
    isExpanded && preParticipants?.length <= 6
      ? "h-full md:h-[250px] max-md:!grid-cols-2 max-lg:!grid-cols-4"
      : isExpanded
      ? "!h-[calc(100vh-175px)]"
      : "";

  const getParticipantGridClass = () => {
    if (
      preParticipants?.length === 2 &&
      isExpanded &&
      !isThreadsOpen &&
      !isScreenSharing
    ) {
      return "grid grid-cols-2 md:grid-cols-4 !py-32 sm:!py-20 md:!py-24";
    }

    if (
      preParticipants?.length <= 5 &&
      isExpanded &&
      !isThreadsOpen &&
      !isScreenSharing
    ) {
      return "grid grid-cols-2 sm:grid-cols-3 py-10 sm:py-16 md:py-6 xl:py-24 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4";
    }

    if (
      preParticipants?.length === 6 &&
      isExpanded &&
      !isThreadsOpen &&
      !isScreenSharing
    ) {
      return "grid grid-cols-2 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4 !py-14 sm:!py-12 xl:!py-20";
    }

    if (isExpanded && !isScreenSharing && !isThreadsOpen) {
      return "grid grid-cols-3 sm:grid-cols-4 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4";
    }

    if (isExpanded && isThreadsOpen) {
      return "grid grid-cols-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4";
    }

    if (isScreenSharing && isExpanded) {
      return "h-full gap-2 w-[20%] md:gap-4 overflow-hidden overflow-y-auto md:!pl-0 scrollbar flex";
    }

    if (preParticipants?.length <= 2 && !isExpanded) {
      return "overflow-y-auto hide-scrollbar flex-grow";
    }

    if (!isExpanded) {
      return "!h-[142px] overflow-y-auto hide-scrollbar flex-grow";
    }

    return "";
  };

  return (
    <div
      className={`font-sans flex gap-6 ${
        isThreadsOpen &&
        "gap-6 !h-[calc(100vh-140px)] sm:!h-[calc(100vh-175px)] xl:!h-[calc(100vh-173px)]"
      }
        ${
          !isThreadsOpen &&
          isExpanded &&
          preParticipants?.length <= 12 &&
          "!h-[calc(100vh-140px)] sm:!h-[calc(100vh-175px)] xl:!h-[calc(100vh-173px)]"
        }
        ${heightClass} 
        ${
          isScreenSharing && isExpanded
            ? "!h-[calc(100vh-138px)] sm:!h-[calc(100vh-213px)] md:!h-[calc(100vh-173px)] py-4 md:py-6 !flex-col md:!flex-row"
            : "flex-col h-full py-2"
        }
        ${isExpanded && !isScreenSharing && "max-sm:!h-[calc(100vh-140px)]"}
        ${newWindowContent && "gap-0 !flex-col md:!flex-row"}`}
    >
      {/* SCREEN SHARE DISPLAY AREA (75% WIDTH WHEN EXPANDED) */}
      {isScreenSharing && localScreenStream && isExpanded && (
        <ScreenShareDisplay
          localScreenStream={localScreenStream}
          isScreenSharing={isScreenSharing}
          isThreadsOpen={isThreadsOpen}
        />
      )}
      {/* PARTICIPANT GRID AREA ( CONTAIN 25% WIDTH WHEN SCREEN SHARED ) */}
      {(!isScreenSharing || !isThreadsOpen) && (
        <div
          className={`
          font-sans max-md:px-4 md:pl-4 ${!isThreadsOpen && "px-4"} 
          grid grid-cols-2 ${
            isScreenSharing &&
            isExpanded &&
            "!grid !grid-cols-3 md:!grid-cols-1 md:!max-w-[233px]"
          } ${!isExpanded && "py-4"} gap-3 h-full w-full
          ${getParticipantGridClass()}
          `}
        >
          {preParticipants?.length > 0 &&
            preParticipants?.map((p, index) => {
              const isExitsInHuddleParticipant =
                participants.length > 0 &&
                participants?.find((pm) => pm?.userId === p?.userId);

              // console.log(isExitsInHuddleParticipant, "----");

              const selfUser =
                isExitsInHuddleParticipant &&
                isExitsInHuddleParticipant?.userId ===
                  workspaceProfileInfo?.userId;

              return (
                <div
                  key={index}
                  className={`group relative flex flex-col items-center justify-center bg-white rounded-[15px] shadow-sm border border-gray-200 transition-all duration-300 ease-in-out overflow-hidden
            ${isExpanded ? "w-full h-full" : "w-full h-full"}
            ${
              isScreenSharing &&
              isExpanded &&
              "max-md:!w-full flex-grow !h-[85px] md:!h-[150px]"
            }
            dark:bg-dark-700 dark:shadow-none dark:border-gray-600 ${
              !isExitsInHuddleParticipant?.isActive && "opacity-50"
            }`}
                >
                  <div
                    className={`flex items-center justify-center bg-gray-200 overflow-hidden rounded-xl select-none
                ${isExpanded ? "w-full h-full" : "w-full h-full"}
                dark:bg-gray-800`}
                  >
                    {/* VIDEO STREAM FROM HERE */}
                    {selfUser ? (
                      <UserView
                        localStream={localStream}
                        isExpanded={isExpanded}
                      />
                    ) : (
                      <PeopleView
                        prePerson={p}
                        person={isExitsInHuddleParticipant}
                        isExpanded={isExpanded}
                        streamURLRef={remoteStreamsRef}
                      />
                    )}
                  </div>

                  {/* InvitedBox */}
                  {isExpanded && !isExitsInHuddleParticipant?.isActive ? (
                    <div className="absolute top-2 left-2 z-20">
                      <InvitedBox />
                    </div>
                  ) : (
                    !isExitsInHuddleParticipant?.isActive && (
                      <div className="absolute inset-0 bg-white/45 backdrop-blur-3xl flex items-center justify-center z-20">
                        <Send className="w-8 cursor-pointer h-8 text-black" />
                      </div>
                    )
                  )}

                  {isExpanded && (
                    <div className="group-hover:opacity-100 opacity-0 duration-300">
                      <div
                        className="absolute bottom-2 left-2 px-2 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-gray-800 text-white bg-opacity-75 backdrop-blur-sm transition
                  dark:bg-gray-900 cursor-pointer dark:text-gray-200 capitalize"
                      >
                        {p?.userId !== workspaceProfileInfo?.userId ? p?.userDisplay?.name : "You"}
                      </div>
                      <button
                        className="absolute top-2 right-2 p-0.5 rounded-md bg-white shadow text-gray-900 hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none transition
                  dark:bg-dark-700 dark:shadow-none dark:text-gray-200 dark:hover:bg-gray-600 dark:hover:text-indigo-300 cursor-pointer"
                      >
                        <EllipsisVertical size={16} />
                      </button>
                      {isExitsInHuddleParticipant &&
                        !isExitsInHuddleParticipant?.isMuted && (
                          <div
                            className="absolute bottom-2 right-2 p-1.5 sm:p-2 rounded-full bg-white text-gray-900 shadow-md
    hover:bg-gray-500 hover:text-black
    dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800 dark:hover:text-white
    focus:outline-none focus:ring-2 focus:ring-black focus:ring-opacity-40
    transition duration-200 ease-in-out cursor-pointer"
                            aria-label="Mic Status"
                          >
                            <MicOff className="size-3" />
                          </div>
                        )}
                      {isExitsInHuddleParticipant &&
                        isExitsInHuddleParticipant?.isMuted && (
                          <div
                            className="absolute bottom-2 right-2 p-1.5 sm:p-2 rounded-full bg-white text-gray-900 shadow-md
    hover:bg-gray-500 hover:text-black
    dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800 dark:hover:text-white
    focus:outline-none focus:ring-2 focus:ring-black focus:ring-opacity-40
    transition duration-200 ease-in-out cursor-pointer"
                            aria-label="Mic Status"
                          >
                            <Mic className="size-3" />
                          </div>
                        )}
                    </div>
                  )}
                </div>
              );
            })}
          {/* WHEN THERE IS A SINGLE PERSON IN HUDDLE */}
          {isSingle && !isScreenSharing && (
            <div
              className={`
              flex flex-col items-center justify-center text-center
              rounded-xl border-2 border-dashed border-gray-300 text-gray-500
              hover:bg-gray-50 transition cursor-pointer
              ${isExpanded ? "w-full aspect-square" : "w-20 h-20"}
              dark:border-gray-600 dark:text-gray-400 dark:hover:bg-gray-700`}
            >
              <Plus size={isExpanded ? 36 : 24} className="mb-2" />
              <p
                className={`${
                  isExpanded ? "text-base" : "text-xs"
                } font-medium`}
              >
                Add people
              </p>
            </div>
          )}
        </div>
      )}
      {/* THREADS AREA FOR DESKTOP (md and above) */}
      {isThreadsOpen && (
        <div className="!w-[45%] pr-4 lg:!w-[30%] max-md:hidden">
          <ThreadsMessage
            userAvatar={ProfileImg}
            threadsMessage={isThreadsOpen}
            threadsMessageCss={threadsMessageCss}
            channelData={channelData}
            workspaceProfileInfo={workspaceProfileInfo}
            isType={"channel"}
            isThreadsOpen={isThreadsOpen}
            setIsThreadsOpen={setIsThreadsOpen}
            selectedThreadsMsg={selectedThreadsMsg}
          />
        </div>
      )}
    </div>
  );
};

export default ParticipantGrid;

//  remoteStreams && remoteStreams.length > 0 ? (
//                     remoteStreams?.map(({ stream, senderId }) => {
// const correctUserStream =
//   isExitsInHuddleParticipant?.userId === senderId;

// console.log(
//   "------------------------------------------------------------------------------------------",
//   stream,
//   senderId
// );

// if (!correctUserStream) return null;

//     return (
//       <video
//         key={senderId}
//         autoPlay
//         playsInline
//         ref={(video) => {
//           if (video && stream) {
//             video.srcObject = stream;
//           }
//         }}
//         style={{ width: 200, height: 150 }}
//       />
//     );
//   })
// ) :
