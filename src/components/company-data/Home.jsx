import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import DirectMessageOrChannles from "./DirectMessageOrChannles";
import { useSelector, useDispatch } from "react-redux";
import { getWorkspaces } from "../../store/workspace/actions";
import DeleteWorkspace from "./DeleteWorkspace";
import EditWorkspace from "./EditWorkspace";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import EditWorkspaceLogo from "./EditWorkspaceLogo";
import { getOwnChannels } from "../../store/channels/actions";
import WorkspaceName from "../modals/WorkspaceName";
import { fetchAllDms } from "../../store/messages/actions";
import {
  DirectMessageIcon,
  DraftAndSentIcon,
  EditIcon,
  HomeWorkspaceArrow,
  MentionAndReactIcon,
  MoreIcon,
  SavedIcon,
  SlackConnectIcon,
  ThreadsIcon,
} from "../common/Icons";
import { getWorkspaceProfile } from "../../store/workspaceProfile/actions";
import { user } from "../../store/auth/slice";
import DraftAndSent from "./DraftAndSent";
import EditWorkspaceModal from "../common/EditWorkspaceModal";
import AdminTools from "../common/AdminTools";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { allDms } from "../../store/messages/dmsSlice";
import { profile } from "../../store/profile/slice";
import BodySkeleton from "../common/Skeletons/BodySkeleton";
import { navigateTo } from "../../utilis/navigationRef";
import { singleWorkspace } from "../../store/workspace/singleWorkSpaceSlice";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { deleteWorkspace } from "../../store/workspace/deleteSlice";
import {
  COOKIES_KEYS,
  LOCAL_STORAGE_KEYS,
  SOCKET_EVENTS,
} from "../../service/config";
import Cookies from "js-cookie";
import { getLocalStorageItem } from "../../utilis/localStorage";
import { onEmitSocket } from "../../service/Sockets/socket";
import { alreadyInDm } from "../../store/messages/unReadCounterSlice";
import HuddleModal from "../modals/HuddleModal";
import HuddleSidebarInvite from "../huddle/HuddleSidebarInvite";
import { liveHuddleStore } from "../../store/huddle/liveHuddleSlice";

const Home = () => {
  const { userInfo } = useSelector(user);
  const dispatch = useDispatch();
  const location = useLocation();
  const [isDelete, setIsDelete] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isLogo, setIsLogo] = useState(false);
  const {
    workspaceInfo,
    success,
    isLoading: selectedLoading,
  } = useSelector(selectedWorkspace);
  const [workspaceModal, setWorkspaceModal] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [editWorkspaceModalOpen, setEditWorkspaceModalOpen] = useState(false);
  const adminDropdownRef = useRef(null);
  const { loading: allLoading, workspacesInfo } = useSelector(getAllWorkspaces);
  const { loading: wpLoading, workspaceProfileInfo } =
    useSelector(workspaceProfile);
  const { loading: mcLoading, channels } = useSelector(myChannels);
  const { loading: adLoading, dms } = useSelector(allDms);
  const { loading: pLoading } = useSelector(profile);
  const { isLoading: isLoader } = useSelector(singleWorkspace);
  const { loading: deleteLoader } = useSelector(deleteWorkspace);
  const [activeModalTab, setActiveModalTab] = useState("Workspace Icon");
  const { isStartedHuddle, isJoinedHuddle } = useSelector(liveHuddleStore);

  // Handle tab selection from AdminTools
  const handleTabClick = (tabName) => {
    setActiveModalTab(tabName);
    // setIsEditModalOpen(true);
    // setIsAdminToolsOpen(false); // Close admin tools when modal opens
  };

  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

  const isLoading =
    deleteLoader ||
    isLoader ||
    pLoading ||
    allLoading ||
    wpLoading ||
    mcLoading ||
    adLoading ||
    selectedLoading;

  // Add resize sidebar functionality
  const [sidebarWidth, setSidebarWidth] = useState(300); // Default width
  const [isResizing, setIsResizing] = useState(false);
  const [initialMouseX, setInitialMouseX] = useState(0);
  const [initialWidth, setInitialWidth] = useState(0);
  const sidebarRef = useRef(null);
  const resizeHandleRef = useRef(null);
  const hasFetchedA = useRef(false);
  const hasFetchedB = useRef(false);

  // Effect to update window size and set mobile flag
  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setIsMobile(width < 768); // Consider mobile if width is less than 768px
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        adminDropdownRef.current &&
        !adminDropdownRef.current.contains(event.target)
      ) {
        setAdminDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (userInfo) {
      if (location?.state?.workspaceId && !hasFetchedA.current) {
        const workspaceId = location.state.workspaceId;
        if (workspaceId) {
          dispatch(getWorkspaces(true, workspaceId));
          hasFetchedA.current = true; // Correctly update the ref
        }
      } else if (
        (location?.state?.refetchWorkSpace || !workspacesInfo) &&
        !hasFetchedB.current
      ) {
        dispatch(getWorkspaces(true));
        hasFetchedB.current = true;
      }
    }
  }, [dispatch, location?.state, userInfo, workspacesInfo]);

  useEffect(() => {
    if (success && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      if (!workspaceProfileInfo) {
        dispatch(getWorkspaceProfile(workspaceId, true));
      }
    }
  }, [success, workspaceInfo, dispatch, workspaceProfileInfo]);

  useEffect(() => {
    if (!channels && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;

      // MODIFIED: Only redirect on desktop, not on mobile
      const shouldNavigate = !isMobile;

      if (location?.pathname?.includes("/home/dm")) {
        dispatch(getOwnChannels({ workspaceId, isRefresh: true }));
      } else if (location?.pathname?.includes("/home/channel")) {
        dispatch(
          getOwnChannels({
            workspaceId,
            isRefresh: true,
            pathName: location?.pathname,
          })
        );
      } else {
        dispatch(
          getOwnChannels({
            workspaceId,
            isRefresh: true,
            isNaviagte: shouldNavigate, // Only navigate on desktop
          })
        );
      }
    }
  }, [
    channels,
    dispatch,
    location?.pathname,
    workspaceInfo,
    workspaceInfo?._id,
    isMobile, // Added isMobile as a dependency
  ]);

  useEffect(() => {
    if (!dms && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      const data = {
        workspaceId: workspaceId,
      };
      dispatch(fetchAllDms(data, true));
    }
  }, [dispatch, dms, workspaceInfo]);

  // Improved resize functionality
  const startResizing = (e) => {
    e.preventDefault();
    setIsResizing(true);
    setInitialMouseX(e.clientX);
    setInitialWidth(sidebarRef.current.offsetWidth);

    // Add cursor styling to entire document during resize
    document.body.style.cursor = "ew-resize";
    document.body.style.userSelect = "none"; // Prevent text selection during resize
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing) return;

      // Calculate width difference based on initial position
      const widthDelta = e.clientX - initialMouseX;
      const newWidth = Math.max(200, Math.min(1000, initialWidth + widthDelta));

      // Set the new width
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      // Reset cursor and user-select when done
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };

    // Add event listeners when resizing starts
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
    }

    // Clean up event listeners
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isResizing, initialMouseX, initialWidth]);

  const handleWorkspaceModal = () => {
    setWorkspaceModal(true);
  };

  const onPressDirectMessages = async () => {
    navigateTo("/direct-message");

    const sto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);
    if (sto) {
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: sto,
      });
    }
    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
    }

    setTimeout(() => {
      dispatch(alreadyInDm(null));
    }, 500);
  };

  const onPressThreadsMessages = () => {
    navigateTo("/home/threads");
  };

  return (
    <>
      {isLoading ? (
        <FullPageLoader />
      ) : (
        <div
          ref={sidebarRef}
          className="bg-[#F8F8F7] border-r max-md:!w-full dark:bg-[#191B1E] flex flex-col relative max-md:h-[calc(100vh-166px)] md:h-[92.8vh] 2xl:h-[calc(100vh-64px)] overflow-hidden h-full"
          style={{ width: `${sidebarWidth}px` }}
        >
          {/* Fixed header */}
          <div className="flex w-full h-[43.55px] pr-2 pl-3 py-2 border-b bg-[#F8F8F7] dark:bg-[#191B1E] justify-between items-center">
            <div className="relative">
              <button
                onClick={handleWorkspaceModal}
                className="text-dark-900 dark:text-gray-700 text-start px-2 group py-0.5 hover:bg-[#dadadab0] hover:rounded-sm duration-100 font-cal-sans !border-b-[#2A282E] cursor-pointer leading-[133%] font-bold flex items-baseline dark:hover:bg-[#2A282E]"
              >
                {workspaceInfo?.name ?? "Workspace"}
                <HomeWorkspaceArrow />
              </button>
              {workspaceModal && (
                <WorkspaceName setWorkspaceModal={setWorkspaceModal} />
              )}
            </div>
            {!isLoading && (
              <div className="cursor-pointer">
                <div className="relative group z-1">
                  {/* <span className="text">
                    <EditIcon />
                  </span> */}
                  {/* <div className="absolute invisible opacity-0 group-hover:visible group-hover:opacity-100 top-1/2 -translate-y-1/2 right-9 mb-2 transition-all duration-300 ease-in-out">
                    <div className="relative px-2 py-2 text-sm text-white bg-gray-900 rounded-lg backdrop-blur-sm bg-opacity-90 border w-full z-10 border-gray-700/50 shadow-xl">
                      <div className="flex items-center space-x-2 text-xs font-bold w-full text-nowrap">
                        New Message
                      </div>
                      <div className="absolute -right-[4.5px] top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 border-r border-b z-0 border-gray-700/50 transform -rotate-[46deg]"></div>
                    </div>
                  </div> */}
                </div>
              </div>
            )}
          </div>
          {/* Scrollable content area */}
          <div className="flex-1 pb-4 overflow-y-scroll scrollbar">
            <div className="mt-3.5 px-3 pr-[23px]">
              <div className="mt-1">
                <button
                  onClick={onPressThreadsMessages}
                  className={`relative flex pl-3 mt-1 gap-1 w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg ${
                    location.pathname === "/home/threads"
                      ? "bg-[#353935] dark:bg-[#555658] !text-white"
                      : ""
                  }`}
                >
                  <ThreadsIcon
                    className={`${
                      location.pathname === "/home/threads" &&
                      "!stroke-white !fill-white"
                    }`}
                  />
                  Threads
                </button>
              </div>
              <div className="mt-1">
                <button
                  onClick={onPressDirectMessages}
                  className={`relative flex mt-1 pl-3 gap-1 w-full items-center hover:bg-[#36454F] dark:hover:bg-[#555658] dark:hover:text-white duration-300 text-sm sm:text-base px-2 dark:text-[#969598] cursor-pointer hover:text-white !mb-0 group py-1.5 rounded-lg ${
                    location.pathname === "/direct-message"
                      ? "bg-[#353935] dark:bg-[#555658] !text-white"
                      : ""
                  }`}
                >
                  <DirectMessageIcon
                    className={`${
                      location.pathname === "/direct-message" &&
                      "stroke-white fill-white"
                    }`}
                  />
                  Direct messages
                </button>
              </div>

              {/* CHANNEL OR DIRECT MESSAGE */}
              <DirectMessageOrChannles />
            </div>
          </div>

          {/* Resize handle - positioned absolutely */}
          <div
            ref={resizeHandleRef}
            className="absolute right-0 top-0 w-3 h-full cursor-ew-resize hover:bg-gray-400 hover:bg-opacity-30 transition-colors"
            onMouseDown={startResizing}
            style={{ touchAction: "none" }} // Prevents scrolling on touch devices
          />

          {/* Modals */}
          {isDelete && <DeleteWorkspace setIsDelete={setIsDelete} />}
          {isEdit && <EditWorkspace onEdit={setIsEdit} />}
          {isLogo && <EditWorkspaceLogo setIsLogo={setIsLogo} />}

          {/* Edit Workspace Modal */}
          <EditWorkspaceModal
            logo={workspaceInfo?.logo?.url}
            isOpen={editWorkspaceModalOpen}
            onClose={() => setEditWorkspaceModalOpen(false)}
            initialTab={activeModalTab}
          />

          {/* Admin Tools */}
          <div className="relative" ref={adminDropdownRef}>
            <AdminTools
              isOpen={adminDropdownOpen}
              onClose={() => setAdminDropdownOpen(false)}
              onEditWorkspaceClick={() => {
                setEditWorkspaceModalOpen(true);
                setAdminDropdownOpen(false);
              }}
              logo={workspaceInfo?.logo?.url}
              workspaceName={workspaceInfo?.name}
              onTabClick={handleTabClick}
            />
          </div>
          <div className="p-2">
            {isStartedHuddle && (
              <HuddleModal />
            )}
            {isJoinedHuddle && <HuddleSidebarInvite />}
          </div>
        </div>
      )}
    </>
  );
};

export default Home;
