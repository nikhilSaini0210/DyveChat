import React, { useState, useRef, useEffect, useCallback } from "react";
import CompanyLogo from "../../assets/images/png/company-logo.png";
import { IoHome, IoNotifications } from "react-icons/io5";
import { BiSolidMessageRoundedDetail } from "react-icons/bi";
import { FaPlus } from "react-icons/fa";
import {
  Link,
  useLocation,
  useNavigate,
  useNavigation,
} from "react-router-dom";
import { FiEdit } from "react-icons/fi";
import { Plus, Turtle, Settings, ChevronRight, Bell } from "lucide-react";
import AddAWorkspace from "../company-data/AddAWorkspace";
import { MdEditSquare } from "react-icons/md";
import { IoIosArrowDown } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchAllMembersInWorkspace,
  getSingleWorkSpace,
} from "../../store/workspace/actions";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import WorkspaceProfileImg from "../modals/WorkspaceProfileImg";
import AdminTools from "../common/AdminTools";
import EditWorkspaceModal from "../common/EditWorkspaceModal";
import { getCurrentStatusChoices } from "../../store/statusupdate/actions";
import { startGetStatus } from "../../store/statusupdate/slice";
import SideBarSkeleton from "../common/Skeletons/SideBarSkeleton";
import { profile } from "../../store/profile/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import {
  clearChannels,
  myChannels,
} from "../../store/channels/mychannelsSlice";
import { allDms, clearDms } from "../../store/messages/dmsSlice";
import {
  ActivityIcon,
  AdminIcon,
  DirectMessageIcon,
  DirectMessageIconSidebar,
  HomeIcon,
} from "../common/Icons";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { navigateTo } from "../../utilis/navigationRef";
import { singleWorkspace } from "../../store/workspace/singleWorkSpaceSlice";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { deleteWorkspace } from "../../store/workspace/deleteSlice";
import { getLocalStorageItem } from "../../utilis/localStorage";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { alreadyInDm } from "../../store/messages/unReadCounterSlice";
import { wsMembers } from "../../store/workspace/workspaceMembersSlice";

export default function Sidebar({
  children,
  isWorkspace,
  workspaceName,
  workspaceLogo,
  workspaces,
}) {
  const location = useLocation();
  const [workspaceModal, setWorkspaceModal] = useState(false);
  const [imgModal, setImgModal] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const [editWorkspaceModalOpen, setEditWorkspaceModalOpen] = useState(false);
  // const [isLoading, setIsLoading] = useState(true); // Add loading state
  const { userInfo } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const { workspacesInfo, loading: allLoading } = useSelector(getAllWorkspaces);
  const { workspaceInfo, isLoading: selectedLoading } =
    useSelector(selectedWorkspace);
  const adminDropdownRef = useRef(null);
  const { loading: pLoading } = useSelector(profile);
  const { loading: wpLoading } = useSelector(workspaceProfile);
  const { loading: mcLoading } = useSelector(myChannels);
  const { loading: adLoading } = useSelector(allDms);
  const { isLoading: isLoader } = useSelector(singleWorkspace);
  const { loading: deleteLoader } = useSelector(deleteWorkspace);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const [activeModalTab, setActiveModalTab] = useState("Workspace Icon");
  const { workspaceMembers } = useSelector(wsMembers);
  // const hasMemberFetched = useRef(false);
  // const fetchCallCompleted = useRef(false);

  // Handle tab selection from AdminTools
  const handleTabClick = (tabName) => {
    setActiveModalTab(tabName);
    setEditWorkspaceModalOpen(true); // ✅ Correct state setter
    setAdminDropdownOpen(false); // ✅ Correct state setter
  };

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleMouseEnter = () => setIsDropdownOpen(true);
  const handleMouseLeave = () => setIsDropdownOpen(false);
  const handleClick = () => setIsDropdownOpen((prev) => !prev);
  const isUserAdmin = () => {
    return (
      workspaceProfileInfo &&
      (workspaceProfileInfo.role === "owner" ||
        workspaceProfileInfo.role === "admin")
    );
  };

  const isLoading =
    deleteLoader ||
    isLoader ||
    pLoading ||
    allLoading ||
    wpLoading ||
    mcLoading ||
    adLoading ||
    selectedLoading;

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

  const linkClass = (path) =>
    `dark:text-white hover:bg-[#e3e3e3] hover:scale-90 dark:hover:bg-[#505050] cursor-pointer text-black text-3xl rounded-md p-1 ${
      location.pathname === path ? "bg-[#e3e3e3b0] dark:bg-[#505050]" : ""
    }`;

  const handleImgModal = () => {
    setImgModal(true);
  };

  const toggleAdminDropdown = (e) => {
    e.preventDefault();
    setAdminDropdownOpen(!adminDropdownOpen);
    if (workspaceProfileInfo && !workspaceMembers) {
      dispatch(
        fetchAllMembersInWorkspace({
          workspaceId: workspaceProfileInfo?.workspaceId,
        })
      );
    }
  };

  const handleEditWorkspace = () => {
    if (workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      dispatch(startGetStatus());
      dispatch(getCurrentStatusChoices(workspaceId));
      setEditWorkspaceModalOpen(true);
      setAdminDropdownOpen(false);
    }
  };

  const onGetSingleWorkSpace = async (item) => {
    if (userInfo) {
      const slug = item?.slug;
      const data = {
        slug: slug,
        isSelected: true,
      };
      navigateTo("/home");
      dispatch(changeWorkspaceResets());
      dispatch(getSingleWorkSpace(data));
      setImgModal(false);
      dispatch(alreadyInDm(null));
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
    }
  };

  const onPressHome = async () => {
    navigateTo("/home");
    dispatch(alreadyInDm(null));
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
  };

  const onPressDms = async () => {
    navigateTo("/direct-message");
    dispatch(alreadyInDm(null));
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
  };
  const onCreateWorkspace = async () => {
    navigateTo("/get-started");
    dispatch(alreadyInDm(null));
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
  };

  const onPressActivity = async () => {
    navigateTo("/activity");
    dispatch(alreadyInDm(null));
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
  };

  // Move useCallback outside useEffect
  // const fetchMembers = useCallback(async () => {
  //   if (
  //     workspaceProfileInfo?.workspaceId &&
  //     !fetchCallCompleted.current &&
  //     !hasMemberFetched.current
  //   ) {
  //     hasMemberFetched.current = true;
  //     fetchCallCompleted.current = true;

  //     await dispatch(
  //       fetchAllMembersInWorkspace({
  //         workspaceId: workspaceProfileInfo.workspaceId,
  //       })
  //     );
  //   }
  // }, [workspaceProfileInfo?.workspaceId, dispatch]);

  // // Use the memoized function in useEffect
  // useEffect(() => {
  //   fetchMembers();

  //   // Cleanup
  //   return () => {
  //     if (!workspaceProfileInfo?.workspaceId) {
  //       fetchCallCompleted.current = false;
  //       hasMemberFetched.current = false;
  //     }
  //   };
  // }, [fetchMembers]); // Only depend on the memoized function

  return (
    <>
      {isLoading ? (
        <aside>
          <FullPageLoader />
        </aside>
      ) : (
        <aside className="sm:flex md:h-full max-md:w-full">
          <div className="dark:bg-dark-800 bg-white border-r dark:border-r-dark-700 border-gray-700 max-md:w-full max-md:justify-between px-4 py-2 flex md:flex-col items-center gap-3.5">
            <div className="relative group max-md:hidden">
              <div
                className="cursor-pointer relative"
                onMouseEnter={() => setImgModal(true)}
              >
                <div className="cursor-pointer">
                  {isWorkspace ? (
                    workspaceLogo ? (
                      <img
                        className="rounded-md dark:filter dark:brightness-90 w-[26px] h-[26px]"
                        src={workspaceLogo}
                        alt="workspaceLogo"
                        width={26}
                        height={26}
                      />
                    ) : (
                      <div className="rounded-md dark:filter dark:brightness-90 bg-dark-900 text-white flex items-center justify-center w-[26px] h-[26px]">
                        {workspaceName?.[0]?.toUpperCase()}
                      </div>
                    )
                  ) : workspaceInfo && workspaceInfo?.logo ? (
                    <div className="relative group cursor-pointer">
                      <img
                        className="rounded-md cursor-pointer w-[27px] h-[27px] dark:filter dark:brightness-90"
                        src={workspaceInfo?.logo?.url}
                        alt="company logo"
                        width={26}
                        height={26}
                      />
                    </div>
                  ) : (
                    <div className="rounded-md dark:filter dark:brightness-90 bg-[#000] dark:text-white flex items-center justify-center w-[26px] h-[26px]">
                      {workspaceInfo?.name?.[0]?.toUpperCase() ?? "W"}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <>
              <button
                onClick={onPressHome}
                className={`${
                  isWorkspace && "pointer-events-none"
                } flex flex-col items-center group`}
              >
                <span className={linkClass("/home")}>
                  <HomeIcon />
                </span>
                <span className="text-[10px] text-black dark:text-white text-center">
                  Home
                </span>
              </button>
              {!isWorkspace && (
                <button
                  onClick={onPressDms}
                  className={`${
                    isWorkspace && "pointer-events-none opacity-30"
                  } flex flex-col items-center group`}
                >
                  <DirectMessageIconSidebar
                    className={linkClass("/direct-message")}
                  />
                  <span className="text-[10px] dark:text-white text-center">
                    DMs
                  </span>
                </button>
              )}
              {!isWorkspace && (
                <button
                  onClick={onPressActivity}
                  className={`${
                    isWorkspace && "pointer-events-none opacity-30"
                  } flex flex-col items-center group`}
                >
                  <Bell size={27} className={`fill-dark dark:fill-white ${linkClass("/activity")}`} />
                  <span className="text-[10px] dark:text-white text-center">
                    Activity
                  </span>
                </button>
              )}
              {!isWorkspace && isUserAdmin() && (
                <div className="relative" ref={adminDropdownRef}>
                  <div>
                    <p
                      onClick={toggleAdminDropdown}
                      className={`${
                        isWorkspace && "pointer-events-none opacity-30"
                      } flex flex-col items-center group cursor-pointer`}
                    >
                      <span className="p-1">
                        <AdminIcon className={linkClass} />
                      </span>
                      <span className="text-[10px] dark:text-white text-center">
                        Admin
                      </span>
                    </p>
                  </div>
                  {/* Admin Dropdown Menu */}
                  <AdminTools
                    isOpen={adminDropdownOpen}
                    onClose={() => setAdminDropdownOpen(false)}
                    logo={workspaceInfo?.logo?.url || workspaceLogo}
                    workspaceName={workspaceInfo?.name || workspaceName}
                    onTabClick={handleTabClick}
                  />
                </div>
              )}

              {/* <button
                onClick={onCreateWorkspace}
                className={`${
                  isWorkspace && "pointer-events-none opacity-30"
                } dark:text-white p-2 rounded-full cursor-pointer duration-300 flex items-center justify-center`}
              >
                <FaPlus className="stroke-0" />
              </button> */}
            </>
          </div>
          {isWorkspace && (
            <div className="md:w-[300px] bg-[#000] dark:bg-[#1E0F20]  max-md:hidden md:h-full pt-3 ">
              <div className="flex w-full justify-between items-center px-2 md:px-5">
                <button className="text-gray-700 leading-[100%] font-bold flex items-center text-start">
                  {isLoading ? "" : workspaceName}
                  {!isWorkspace && (
                    <IoIosArrowDown className="dark:text-white ml-2" />
                  )}
                </button>
                {!isWorkspace && <MdEditSquare className="dark:text-white" />}
              </div>
            </div>
          )}
          {/* {!isWorkspace && (
            <button className="cursor-pointer fixed bottom-24 md:hidden right-6 dark:border bg-white dark:bg-[#191B1E] rounded-md flex items-center justify-center size-12 z-10">
              <FiEdit />
            </button>
          )} */}

          {/* ADD A WORKSPACE MODAL */}
          {workspaceModal && <AddAWorkspace setWorkspace={setWorkspaceModal} />}
          {/* WORKSPACE PROFILE IMAGE MODAL */}
          {/* {imgModal && (
            <>
              {!isWorkspace && (
                <WorkspaceProfileImg
                  setImgModal={setImgModal}
                  userInfo={userInfo}
                  workspaces={workspacesInfo?.workspaces}
                  onGetSingleWorkSpace={onGetSingleWorkSpace}
                />
              )}
            </>
          )} */}
          {/* EDIT WORKSPACE MODAL */}
          <EditWorkspaceModal
            logo={workspaceInfo?.logo?.url || workspaceLogo}
            isOpen={editWorkspaceModalOpen}
            onClose={() => setEditWorkspaceModalOpen(false)}
            initialTab={activeModalTab}
          />
        </aside>
      )}
    </>
  );
}
