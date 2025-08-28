import React, { useRef, useState, useEffect, useCallback } from "react";
import ReactDOM from "react-dom/client";
import { ExternalLink } from "lucide-react";
import HuddleControls from "../../components/huddle/HuddleControls";
import ParticipantGrid, {
  VideoView,
} from "../../components/huddle/ParticipantGrid";
import NewWindowContent from "../../components/huddle/NewWindowContent";
import { Provider, useDispatch, useSelector } from "react-redux";
import store from "../../store/store";
import { BrowserRouter } from "react-router-dom";
import "../../index.css"; // This import is processed by your build tool
import { emit } from "../../service/Huddle/huddleSocket";
import { SOCKET_EVENTS } from "../../service/config";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import {
  huddleStopped,
  liveHuddleStore,
  toggle,
} from "../../store/huddle/liveHuddleSlice";
import { CallLoader } from "../common/Loader/ChatLoader";
// import { useWebRTCAdvanced } from "../../service/Webrtc/useWebRTCAdvanced";
// import { useWebRTCs } from "../../service/Webrtc/useWebRTCs";

export default function HuddleModal() {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isViewingInNewWindow, setIsViewingInNewWindow] = useState(false);

  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [localVideoStream, setLocalVideoStream] = useState(null);
  const [localScreenStream, setLocalScreenStream] = useState(null);
  const windowRef = useRef(null);
  const newWindowRootRef = useRef(null);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { channels } = useSelector(myChannels);
  const {
    channelId,
    huddleId,
    preParticipants,
    videoOn,
    micOn,
    participants,
    preLoader,
  } = useSelector(liveHuddleStore);
  const dispatch = useDispatch();
  // const { toggleMic, toggleVideo } = useWebRTCAdvanced();
  const [remoteStreams, setRemoteStreams] = useState([]);

  // console.log("HuddleModal huddleStartData:", huddleStartData);
  // console.log("remoteStreams==============================:", preParticipants);

  const huddleChannel =
    channels && channels.find((channel) => channel?._id === channelId);
  const isSingle = preParticipants?.length === 1;

  // TRACK THE VIDEO ON/OFF ON MINI WINDOW
  // const stopTracks = (stream) => {
  //   if (stream) {
  //     stream.getTracks().forEach((track) => track.stop());
  //   }
  // };

  // SCREEN TOGGLE HANDLER HOW WE CAN SHARE OR STOP
  const handleScreenShareToggle = async () => {
    if (isScreenSharing) {
      // stopTracks(localScreenStream);
      setLocalScreenStream(null);
      setIsScreenSharing(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true,
        });
        setLocalScreenStream(stream);
        setIsScreenSharing(true);
        stream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          setLocalScreenStream(null);
        };
      } catch (error) {
        console.error("Error accessing screen share:", error);
        console.log("Could not share your screen. Please grant permission.");
        setIsScreenSharing(false);
      }
    }
  };
  // CAMERA HANDLER ON/OFF FUNCTIONALITY
  const handleCameraToggle = async () => {
    // await toggleVideo();
    const newVideoState = !videoOn;
    dispatch(toggle({ type: "video", enabled: newVideoState }));
    await emit(SOCKET_EVENTS.EMITTER.HUDDLE_TOGGLE_MEDIA, {
      huddleId: huddleId,
      members: preParticipants,
      userId: workspaceProfileInfo?.userId,
      userDisplay: workspaceProfileInfo?.userDisplay,
      type: "video",
      enabled: newVideoState,
    });
  };
  // HANDLE MIC TOGGLE
  const handleMicToggle = async () => {
    // await toggleMic();
  };
  // OUR FIRST MAIN MODAL CLOSE HANDLER
  const handleMainModalClose = async () => {
    if (windowRef.current && !windowRef.current.closed) {
      windowRef.current.close();
    }
    if (newWindowRootRef.current) {
      newWindowRootRef.current.unmount();
      newWindowRootRef.current = null;
    }
    // stopTracks(localVideoStream);
    // stopTracks(localScreenStream);
    setRemoteStreams([]);
    setLocalVideoStream(null);
    setLocalScreenStream(null);
    setIsScreenSharing(false);
    setIsViewingInNewWindow(false);
    // await closeWebrtc();
    await emit(SOCKET_EVENTS.EMITTER.HUDDLE_LEAVE, {
      huddleId: huddleId,
      members: preParticipants,
      userId: workspaceProfileInfo?.userId,
      userDisplay: workspaceProfileInfo?.userDisplay,
    });
    dispatch(huddleStopped());
  };
  // HOW TO CLOSE NEW WINDOW WITHOUT LEAVE HUDDLE
  const handleNewWindowClose = useCallback(() => {
    setIsViewingInNewWindow(false);
    if (newWindowRootRef.current) {
      newWindowRootRef.current.unmount();
      newWindowRootRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (windowRef.current && !windowRef.current.closed) {
        windowRef.current.close();
      }
      if (newWindowRootRef.current) {
        newWindowRootRef.current.unmount();
      }
      // stopTracks(localVideoStream);
      // stopTracks(localScreenStream);
    };
  }, []);
  // WHOLE CONTENT OF NEW WINDOW
  const getNewWindowContent = useCallback(() => (
    <Provider store={store}>
      <BrowserRouter>
        <NewWindowContent
          isExpanded={true}
          isSingle={isSingle}
          handleOnClose={handleMainModalClose}
          participants={preParticipants}
          localParticipantId={workspaceProfileInfo?.userId || 1}
          isScreenSharing={isScreenSharing}
          localVideoStream={localVideoStream}
          localScreenStream={localScreenStream}
          isCameraOn={videoOn}
          isMicOn={micOn}
          onScreenShareToggle={handleScreenShareToggle}
          onCameraToggle={handleCameraToggle}
          onMicToggle={handleMicToggle}
          remoteStreams={remoteStreams}
        />
      </BrowserRouter>
    </Provider>
  ));

  useEffect(() => {
    if (
      isViewingInNewWindow &&
      newWindowRootRef.current &&
      windowRef.current &&
      !windowRef.current.closed
    ) {
      newWindowRootRef.current.render(getNewWindowContent());
    }
  }, [isViewingInNewWindow, getNewWindowContent]);
  // LEAVE THE HUDDLE
  const handleClick = () => {
    if (windowRef.current && !windowRef.current.closed) {
      windowRef.current.focus();
      return;
    }

    const newWindow = window.open(
      "",
      "_blank",
      "width=375,height=600,right=0,top=0"
    );

    if (newWindow) {
      windowRef.current = newWindow;
      const stylesheets = Array.from(
        document.querySelectorAll('link[rel="stylesheet"]')
      )
        .map((link) => link.href)
        .filter((href) => href.startsWith(window.location.origin));
      const styleTags = Array.from(document.querySelectorAll("style")).map(
        (style) => style.innerHTML
      );
      const styleLinksHtml = stylesheets
        .map((href) => `<link rel="stylesheet" href="${href}">`)
        .join("");
      const inlineStylesHtml = styleTags
        .map((content) => `<style>${content}</style>`)
        .join("");

      // --- START OF CHANGE ---
      // Determine if the main document is currently in dark mode
      const isDarkModeActive =
        document.documentElement.classList.contains("dark");
      const htmlClass = isDarkModeActive ? "dark" : ""; // Add 'dark' class if active
      // --- END OF CHANGE ---

      newWindow.document.write(`
        <!DOCTYPE html>
        <html lang="en" class="${htmlClass}"> <head>
            <title>Mini Huddle</title>
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            ${styleLinksHtml}
            ${inlineStylesHtml}
            <style>
              html, body {
                height: 100%;
                margin: 0;
                padding: 0;
                overflow: hidden;
                font-family: 'Inter', sans-serif;
                /* Ensure background matches the default dark mode body background if dark mode is active */
                background-color: #f1f0ed; /* Default light background */
              }
              html.dark, body.dark {
                background-color: #0a0a0a;
              }
              #new-window-root {
                height: 100%;
                display: flex;
                flex-direction: column;
                overflow: hidden;
              }
            </style>
          </head>
          <body>
            <div id="new-window-root"></div>
          </body>
        </html>
      `);

      newWindow.document.close();
      const checkReady = () => {
        const container = newWindow.document.getElementById("new-window-root");
        if (
          container &&
          newWindow.document.styleSheets.length >= stylesheets.length
        ) {
          const root = ReactDOM.createRoot(container);
          newWindowRootRef.current = root;
          root.render(getNewWindowContent());
          setIsViewingInNewWindow(true);
        } else {
          setTimeout(checkReady, 50);
        }
      };

      newWindow.onload = () => {
        checkReady();
      };
      if (newWindow.document.readyState === "complete") {
        checkReady();
      }

      newWindow.onbeforeunload = () => {
        handleNewWindowClose();
      };
    }
  };

  // useWebrtcSocket({
  //   onSignalOffer: (signalData) => {
  //     createPeerConnectionJoinner(
  //       signalData?.from,
  //       signalData?.offer,
  //       workspaceProfileInfo?.userId,
  //       setRemoteStreams
  //     );
  //   },
  //   onSignalCandidate: (signalData) => {
  //     handleSignalingData({
  //       type: "icecandidate",
  //       userId: signalData?.from,
  //       candidate: signalData?.candidate,
  //     });
  //   },
  //   onSignalAnswer: (signalData) => {
  //     handleSignalingData({
  //       type: "answer",
  //       userId: signalData?.from,
  //       answer: signalData?.answer,
  //     });
  //   },
  // });

  // useEffect(() => {
  //   if (localVideoStream) {
  //     participantMembers?.participants?.forEach((pr) => {
  //       if (pr.userId !== workspaceProfileInfo?.userId) {
  //         createPeerConnectionSender(localVideoStream, pr.userId);
  //       }
  //     });
  //   }
  // }, [
  //   createPeerConnectionSender,
  //   localVideoStream,
  //   participantMembers,
  //   workspaceProfileInfo?.userId,
  // ]);

  // FOR VIDEO CALLING
  // useEffect(() => {
  //   let stream;

  //   const startStream = async () => {
  //     if (!isCameraOn && !isMicOn) {
  //       return;
  //     }

  //     try {
  //       stream = await navigator.mediaDevices.getUserMedia({
  //         video: isCameraOn,
  //         audio: isMicOn,
  //       });

  //       setLocalVideoStream(stream);
  //     } catch (err) {
  //       console.error("Error accessing media devices:", err);
  //     }
  //   };

  //   startStream();

  //   return () => {
  //     // Cleanup on unmount or dependency change
  //     if (stream) {
  //       stream.getTracks().forEach((track) => track.stop());
  //     }
  //   };
  // }, [isCameraOn, isMicOn]);

  return (
    <div
      className={`inset-0 transition-all max-md:h-screen max-md:w-full duration-500 ease-in-out z-50 font-ui-sans ${
        isExpanded ? "p-0 fixed z-[500] top-0 left-0" : ""
      }`}
    >
      <div
        className={`max-md:fixed max-md:z-[500] max-md:w-[250px] max-md:bottom-2 max-md:left-2 ${
          isExpanded ? "w-full h-full rounded-none" : "rounded-lg"
        }
        transition-all duration-300 overflow-hidden flex flex-col relative border border-[#e0dfdb] dark:border-[#383838]`}
      >
        <div
          className={`flex flex-col bg-white
            justify-between h-full dark:bg-[linear-gradient(to_top_right,_#1a1a1a,_#121212,_#0a0a0a)]`}
        >
          {/* TOP BAR IN MAIN MODAL */}
          <div className="flex gap-3 items-center justify-between py-2 px-3">
            {!isExpanded && (
              <div className="text-[#8e8e8e] font-semibold font-sans text-sm dark:text-[#b0b0b0]">
                {huddleChannel?.name || "Huddle"}
              </div>
            )}
            <button
              onClick={handleClick}
              className={`z-50 text-[#8e8e8e] hover:bg-[#e0dfdb] p-1 rounded-md cursor-pointer ${
                isExpanded ? "top-4 right-20 hidden" : ""
              }
              ${
                !isExpanded ? "flex items-center gap-1" : ""
              } dark:text-[#b0b0b0] dark:hover:bg-[#2c2c2c]`}
            >
              <ExternalLink size={20} />
            </button>{" "}
          </div>
          {/* SHOW WHEN OPEN IN NEW WINDOW */}
          {!isExpanded && isViewingInNewWindow ? (
            <div className="flex flex-col items-center justify-center h-full text-center text-[#8e8e8e] text-lg font-semibold px-4 py-8 dark:text-[#b0b0b0]">
              {" "}
              {/* Adjusted text color for dark mode */}
              <ExternalLink size={40} className="mb-2" />
              <p>Viewing in a new window</p>
              <p className="text-sm font-normal mt-1">
                Close the new window to bring it back here.
              </p>
            </div>
          ) : (
            <div
              className={`flex flex-grow ${
                isScreenSharing && isExpanded ? "flex-row" : "flex-col"
              }`}
            >
              {/* SCREEN SHARE DISPLAY */}
              {isScreenSharing && localScreenStream && isExpanded && (
                <div
                  className={`w-3/4 flex-shrink-0 bg-gray-900 relative rounded-xl overflow-hidden`}
                >
                  <VideoView
                    stream={localScreenStream}
                    isLocal={true}
                    isMain={true}
                  />
                  <div className="absolute bottom-2 left-2 opacity-0 group-hover:opacity-100 px-2 py-0.5 rounded-full text-xs sm:text-sm font-medium bg-gray-800 text-white bg-opacity-75 backdrop-blur-sm transition">
                    Your Screen
                  </div>
                </div>
              )}

              {/* GRID AREA */}
              {preLoader ? (
                <div className="h-39 flex items-center justify-center">
                  <CallLoader />
                </div>
              ) : (
                <div
                  className={`${
                    isScreenSharing && isExpanded ? "w-1/4" : "w-full"
                  } ${isExpanded ? "flex flex-col" : ""}`}
                >
                  <ParticipantGrid
                    isExpanded={isExpanded}
                    isSingle={isSingle}
                    localScreenStream={localScreenStream}
                    isScreenSharing={isScreenSharing}
                  />
                </div>
              )}
            </div>
          )}

          <HuddleControls
            isExpanded={isExpanded}
            onClose={
              isViewingInNewWindow ? handleNewWindowClose : handleMainModalClose
            }
            onScreenShareToggle={handleScreenShareToggle}
            isScreenSharing={isScreenSharing}
            onCameraToggle={handleCameraToggle}
            isCameraOn={videoOn}
            onMicToggle={handleMicToggle}
            isMicOn={micOn}
            participantCount={participants?.length}
          />
        </div>
      </div>
    </div>
  );
}
