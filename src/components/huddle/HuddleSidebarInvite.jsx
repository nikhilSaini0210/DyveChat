import React, { useRef, useEffect } from "react";
import ReactDOM from "react-dom/client";
import HuddlePopupContent from "./HuddlePopupContent";
import "../../index.css";

// Import Lucide React icons
import { Video, UserPlus, XCircle } from "lucide-react"; // Example icons to use
import { useDispatch, useSelector } from "react-redux";
import { emit } from "../../service/Huddle/huddleSocket";
import { SOCKET_EVENTS } from "../../service/config";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { fetchAllHuddleChannelMembers } from "../../store/channels/actions";
import {
  addPreParticipants,
  declineHuddle,
  huddleJoinedSuccess,
  huddleStarted,
  liveHuddleStore,
} from "../../store/huddle/liveHuddleSlice";
import { showNotification } from "../../service/Notification/notificationToast";

const HuddleSidebarInvite = ({ setShowHuddleSidebar, setHuddleStatus }) => {
  const huddlePopupRef = useRef(null);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { channels } = useSelector(myChannels);
  const { channelId, huddleId, preParticipants } = useSelector(liveHuddleStore);
  const dispatch = useDispatch();

  const huddleChannel =
    channels && channels.find((channel) => channel?._id === channelId);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.origin !== window.location.origin) {
        return;
      }

      if (event.data && event.data.type === "HUDDLE_POPUP_CLOSED") {
        setShowHuddleSidebar(false);
        setHuddleStatus("closed");
        console.log(
          "Popup closed by user action within the popup or via browser."
        );
        if (huddlePopupRef.current && !huddlePopupRef.current.closed) {
          huddlePopupRef.current.close();
        }
      }
    };

    window.addEventListener("message", handleMessage);

    return () => {
      if (huddlePopupRef.current && !huddlePopupRef.current.closed) {
        huddlePopupRef.current.close();
      }
      window.removeEventListener("message", handleMessage);
    };
  }, [setShowHuddleSidebar, setHuddleStatus]);

  const openHuddlePopup = () => {
    if (huddlePopupRef.current && !huddlePopupRef.current.closed) {
      huddlePopupRef.current.close();
    }
    const popup = window.open(
      "",
      "_blank",
      "width=375,height=400,right=50,top=50,resizable=yes,scrollbars=no,"
    );
    huddlePopupRef.current = popup;

    // IF NEW WINDOW IS OPEN THEN APPLY THE CSS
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
    const isDarkModeActive =
      document.documentElement.classList.contains("dark");
    const htmlClass = isDarkModeActive ? "dark" : "";

    popup.document.write(`
            <!DOCTYPE html>
            <html lang="en" class="${htmlClass}">
                <head>
                    <title>Huddle</title>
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
                            background-color: #f1f0ed;
                        }
                        html.dark, body.dark {
                            background-color: #0a0a0a;
                        }
                        #huddle-root {
                            height: 100%;
                            display: flex;
                            flex-direction: column;
                            overflow: hidden;
                        }
                    </style>
                </head>
                <body>
                    <div id="huddle-root"></div>
                </body>
            </html>
        `);
    popup.document.close();

    const checkReady = () => {
      const container = popup.document.getElementById("huddle-root");
      if (
        container &&
        popup.document.styleSheets.length >= stylesheets.length
      ) {
        const root = ReactDOM.createRoot(container);
        root.render(<HuddlePopupContent />);
      } else {
        setTimeout(checkReady, 50);
      }
    };

    popup.onload = () => {
      checkReady();
    };
    if (popup.document.readyState === "complete") {
      checkReady();
    }

    popup.onbeforeunload = () => {
      window.opener.postMessage(
        { type: "HUDDLE_POPUP_CLOSED" },
        window.location.origin
      );
    };

    setHuddleStatus("active_in_popup");
    setShowHuddleSidebar(false);
  };

  const handleJoin = async () => {
    if (preParticipants?.length > 0) {
      await emit(SOCKET_EVENTS.EMITTER.HUDDLE_USER_JOIN, {
        huddleId: huddleId,
        members: preParticipants,
        userId: workspaceProfileInfo?.userId,
        userDisplay: workspaceProfileInfo?.userDisplay,
      });
      dispatch(huddleStarted());
      dispatch(huddleJoinedSuccess());
    } else {
      showNotification.info(
        "Joining is not yet available. Please try again later."
      );
    }
  };

  const onDecline = async () => {
    if (preParticipants?.length > 0) {
      dispatch(declineHuddle());
      await emit(SOCKET_EVENTS.EMITTER.HUDDLE_DECLINE, {
        huddleId: huddleId,
        members: preParticipants,
        userId: workspaceProfileInfo?.userId,
        userDisplay: workspaceProfileInfo?.userDisplay,
      });
    } else {
      showNotification.info(
        "Decline action is not available yet. Please try again later."
      );
    }
  };

  const fetchChannelMem = React.useCallback(async () => {
    const res = await fetchAllHuddleChannelMembers(channelId);
    if (res?.success) {
      dispatch(addPreParticipants(res?.data));
    }
  }, [channelId, dispatch]);

  useEffect(() => {
    if (channelId) {
      fetchChannelMem();
    }
  }, [dispatch, channelId, fetchChannelMem]);

  return (
    <div
      className="
            bg-[linear-gradient(to_top_right,_#fafafa,_#f5f3f0,_f1f0ed)]
            dark:bg-[linear-gradient(to_top_right,_#1a1a1a,_#121212,_#0a0a0a)]
            p-4 rounded-xl shadow-lg border border-[#e0dfdb] dark:border-[#383838]
            max-w-sm mx-auto  font-sans text-gray-800 dark:text-gray-200
        "
    >
      <div className="flex mb-4">
        <span className="text-[#8e8e8e] dark:text-[#b0b0b0] mr-3">
          <Video size={28} />
        </span>
        <p className="text-base font-semibold text-gray-900 dark:text-white">
          Join huddle with {huddleChannel?.name || "Unknown Channel"}
        </p>
      </div>

      <div className="space-y-3">
        <button
          onClick={handleJoin}
          className="
                        w-full py-3 rounded-md
                        bg-blue-600 hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 focus:outline-none
                        text-white font-bold transition-colors duration-200
                        dark:bg-blue-700 dark:hover:bg-blue-800 dark:focus:ring-blue-800
                        flex items-center justify-center gap-2 {/* Added for icon alignment */}
                    "
        >
          <Video size={20} />
          Join
        </button>
        {/* <button
          className="
                        w-full py-3 rounded-md
                        hover:bg-[#f0f0ed] bg-[#e0dfdb] focus:ring-4 focus:ring-gray-300 focus:outline-none
                        text-gray-800 font-semibold transition-colors duration-200
                        dark:bg-[#2c2c2c] dark:hover:bg-[#383838] dark:focus:ring-gray-700 dark:text-gray-200
                        flex items-center justify-center gap-2
                    "
        >
          <UserPlus size={20} />
          Be there soon
        </button> */}
        <button
          onClick={onDecline}
          className="
                        w-full py-3 rounded-md
                        bg-red-500 hover:bg-red-600 focus:ring-4 focus:ring-red-300 focus:outline-none
                        text-white font-bold transition-colors duration-200
                        dark:bg-red-600 dark:hover:bg-red-700 dark:focus:ring-red-800
                        flex items-center justify-center gap-2 {/* Added for icon alignment */}
                    "
        >
          <XCircle size={20} />
          Decline
        </button>
      </div>
    </div>
  );
};

export default HuddleSidebarInvite;
