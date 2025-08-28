import React, { useEffect, useState } from "react";
import { FiAlignJustify } from "react-icons/fi";
import {
  FilterIcon,
  HistoryIcon,
  LeftArrowIcon,
  QuestionIcon,
  RightArrowIcon,
  SearchIcon,
} from "../common/Icons";
import ProfileDropdown from "./ProfileDropdown";
import ProfileImage from "../../assets/images/png/profile.png";
import CompanyLogo from "../../assets/images/png/company-logo.png";
import Help from "../common/Help";
import { useDispatch, useSelector } from "react-redux";
import WorkspaceProfileImg from "../modals/WorkspaceProfileImg";
import RecentHistory from "../modals/RecentHistory";
import { goBack, goForward, navigateTo } from "../../utilis/navigationRef";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { History, ListFilter } from "lucide-react";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { user } from "../../store/auth/slice";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { getSingleWorkSpace } from "../../store/workspace/actions";
import { getLocalStorageItem } from "../../utilis/localStorage";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { alreadyInDm } from "../../store/messages/unReadCounterSlice";
import { emojiGetter, textGetter } from "../../utilis/emojiGetter";
import { showNotification } from "../../service/Notification/notificationToast";

const HeaderData = ({
  setIsDropdownOpen,
  dropdownRef,
  isWorkspace,
  handleShowWorkspace,
  isDropdownOpen,
  setShowPreferencesModal,
  setShowProfile,
  showProfile,
}) => {
  const [helpDesk, setHelpDesk] = useState(false);
  const [imgModal, setImgModal] = useState();
  const [history, setHistory] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("");
  const [workspaceLogo, setWorkspaceLogo] = useState("");
  const { workspaceInfo, success } = useSelector(selectedWorkspace);
  const { workspacesInfo } = useSelector(getAllWorkspaces);
  const [placeholder, setPlaceHolder] = useState("");
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const [search, setSearch] = useState("");
  const { userInfo } = useSelector(user);
  const dispatch = useDispatch();

  const handleHistory = () => {
    setHistory(true);
  };

  const onGetSingleWorkSpace = async (item) => {
    if(item?.workspaceCurrentStatus === "freezed") {
      showNotification.error("This workspace is freezed");
      return;
    }
    if (userInfo) {
      const slug = item?.slug;
      const data = {
        slug: slug,
        isSelected: true,
        isNavigate: true,
      };
      navigateTo("/home");
      dispatch(changeWorkspaceResets());
      dispatch(getSingleWorkSpace(data));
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

  useEffect(() => {
    if (success && workspaceInfo) {
      const s = "Search " + workspaceInfo?.name;
      setPlaceHolder(s);
      setWorkspaceLogo(workspaceInfo?.logo?.url);
      setWorkspaceName(workspaceInfo?.name);
    }
  }, [success, workspaceInfo]);

  const [isFocused, setIsFocused] = useState(false);

  const onPressBack = async () => {
    goBack(-1);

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

  const onPressForward = async () => {
    goForward(1);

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

  // const elements = document.querySelectorAll(".remove-z-index");
  // if (isDropdownOpen) {
  //   elements.forEach((el) => el.classList.add("!z-0"));
  // } else {
  //   elements.forEach((el) => el.classList.remove("!z-0"));
  // }

  // Once data is loaded, render the actual content
  return (
    <div className={`${isWorkspace && "py-3"}`}>
      {!isWorkspace && (
        <div className={"flex gap-5 justify-between items-center"}>
          {/* Mobile workspace logo and name */}
          <div
            className="md:hidden flex items-center gap-2 sm:gap-3 group cursor-pointer"
            onClick={() => setImgModal(true)}
          >
            <img
              className="rounded-md pl-0"
              src={workspaceLogo !== "" ? workspaceLogo : CompanyLogo}
              alt="company logo"
              width={26}
              height={26}
            />
            <h3 className="text-base sm:text-lg leading-[120%] font-bold text-dark-900 dark:text-white">
              {workspaceName}
            </h3>
          </div>
          {imgModal && (
            <WorkspaceProfileImg
              workspaces={workspacesInfo?.workspaces}
              setImgModal={setImgModal}
              onGetSingleWorkSpace={onGetSingleWorkSpace}
            />
          )}

          {/* Navigation controls */}
          <div className="flex items-center justify-between w-[22%] max-md:hidden pl-[10px]">
            <FiAlignJustify
              className={`${
                isWorkspace && "pointer-events-none"
              } text-xl text-dark-900 dark:text-white hover:scale-125 ml-1 duration-300 cursor-pointer`}
              onClick={handleShowWorkspace}
            />
            <div className="flex items-center gap-5">
              <button
                className="cursor-pointer hover:scale-125 duration-300"
                onClick={onPressBack}
              >
                <LeftArrowIcon />
              </button>
              <button
                className="cursor-pointer hover:scale-125 duration-300"
                onClick={onPressForward}
              >
                <RightArrowIcon />
              </button>
              {/* <div
                onClick={handleHistory}
                className="cursor-pointer group relative"
              >
                <History
                  className="opacity-65 hover:scale-125 text-white hover:opacity-100 duration-300"
                  size={16}
                />
                <div class="absolute invisible opacity-0 group-hover:visible group-hover:opacity-100 -bottom-11 -right-6 mb-2">
                  <div class="relative px-2 py-2 text-sm text-white bg-gray-900 rounded-lg backdrop-blur-sm bg-opacity-90 border w-full z-10 border-gray-700/50 shadow-xl">
                    <div class="flex items-center space-x-2 text-xs font-bold w-full text-nowrap">
                      History
                    </div>
                    <div class="absolute left-1/2 -top-[4.4px] -translate-x-1/2 w-2 h-2 bg-gray-900 border-r border-b z-0 border-gray-700/50 transform -rotate-[135deg]"></div>
                  </div>
                </div>
              </div> */}
            </div>
          </div>

          {/* Search bar */}
          <div className="w-[76%] max-md:hidden">
            <div className="flex max-w-[715px] relative group w-full items-center justify-between bg-[#dadadab0] dark:bg-gray-800 rounded-md dark:border dark:border-[#49474B] px-2 py-1.5">
              <div className="flex items-end gap-2 w-full">
                <span className="text-dark-900 dark:text-gray-700 relative -top-px">
                  <SearchIcon />
                </span>
                <input
                  className="placeholder:text-dark-900 text-dark-900 dark:text-white dark:placeholder:text-white text-[10px] leading-[100%] w-full outline-none bg-transparent border-none"
                  type="search"
                  placeholder={placeholder}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
              </div>
              <ListFilter size={14} />

              <div
                className={`${
                  isFocused && "opacity-100 transition-all duration-300"
                } absolute z-50 duration-300 bottom-[-3.2rem] left-1/2 -translate-x-1/2 mb-2 opacity-0`}
              >
                <div className="relative px-2 py-2 text-sm text-white bg-gray-900 rounded-lg backdrop-blur-sm bg-opacity-90 border w-max border-gray-700/50 shadow-xl">
                  <div className="flex items-center space-x-2 text-xs font-bold whitespace-nowrap">
                    Coming Soon
                  </div>
                  <div className="absolute left-1/2 -top-[4.4px] -translate-x-1/2 w-2 h-2 bg-gray-900 border-r border-b border-gray-700/50 transform -rotate-[135deg]"></div>
                </div>
              </div>
            </div>
          </div>

          {/* Profile and help section */}
          <div className="flex items-center gap-4 justify-end md:w-[60px] relative" ref={dropdownRef}>
            {/* <div
              className="max-md:hidden relative group hover:scale-125 duration-300 cursor-pointer"
              onClick={() => setHelpDesk(true)}>
              <QuestionIcon />
              <div class="absolute invisible opacity-0 group-hover:visible group-hover:opacity-100 top-1/2 -translate-y-1/2 right-6 mb-2 transition-all duration-300 ease-in-out">
                <div class="relative px-2 py-1.5 text-sm text-white bg-gray-900 rounded-lg backdrop-blur-sm bg-opacity-90 border w-full z-10 border-gray-700/50 shadow-xl">
                  <div class="flex items-center space-x-2 text-xs font-bold w-full text-nowrap">
                    Help
                  </div>
                  <div class="absolute -right-[4.7px] top-1/2 -translate-y-1/2 w-2 h-2 bg-gray-900 border-r border-b z-0 border-gray-700/50 transform -rotate-[46deg]"></div>
                </div>
              </div>
            </div> */}
            <div
              className="relative cursor-pointer group"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
            >
              {workspaceProfileInfo?.userDisplay?.userCurrentStatus !==
                "active" &&
                emojiGetter(
                  workspaceProfileInfo?.userDisplay?.userCurrentStatus
                ) && (
                  <div className="absolute top-1/2 -translate-y-1/2 -left-6 w-[28px] pr-1 h-[calc(100%-1px)] rounded-tl-md rounded-bl-md bg-[#b3bab882] dark:border-dark-800 flex items-center justify-center text-xs">
                    {emojiGetter(
                      workspaceProfileInfo?.userDisplay?.userCurrentStatus
                    )}
                  </div>
                )}

              <div className="relative z-0">
                <img
                  className="w-[26px] md:w-[30px] rounded-md object-cover relative"
                  src={
                    workspaceProfileInfo
                      ? workspaceProfileInfo?.userDisplay?.avatar
                      : ProfileImage
                  }
                  width={30}
                  height={30}
                  alt="profile"
                />
                <div className="absolute -bottom-1 z-[2] -right-1 w-3 h-3 bg-[#05A56B] rounded-full border-2 border-white dark:border-dark-800"></div>

                <div className="absolute right-10 -top-0.5 border ml-2 group-hover:flex flex-col bg-white dark:bg-black text-white text-xs rounded-lg px-3 py-2 z-50 shadow-md w-max hidden">
                  <div className="flex items-center gap-2">
                    <div className="font-semibold text-sm text-dark-900 dark:text-white">
                      <p className="capitalize">
                        {workspaceProfileInfo?.userDisplay?.name}
                      </p>
                    </div>
                    <div className="w-2 h-2 bg-[#05A56B] border-2 rounded-[1px] border-white dark:border-dark-800"></div>
                  </div>

                  {workspaceProfileInfo?.userDisplay?.userCurrentStatus !==
                    "active" && (
                    <div className="pt-1 text-center flex gap-1 items-center">
                      {emojiGetter(
                        workspaceProfileInfo?.userDisplay?.userCurrentStatus
                      ) && (
                        <div>
                          {emojiGetter(
                            workspaceProfileInfo?.userDisplay?.userCurrentStatus
                          )}
                        </div>
                      )}
                      {textGetter(
                        workspaceProfileInfo?.userDisplay?.userCurrentStatus
                      ) && (
                        <div className="dark:text-white text-dark-900">
                          {textGetter(
                            workspaceProfileInfo?.userDisplay?.userCurrentStatus
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Dropdown */}
            {isDropdownOpen && (
              <ProfileDropdown
                setShowPreferencesModal={setShowPreferencesModal}
                setIsDropdownOpen={setIsDropdownOpen}
                setShowProfile={setShowProfile}
                showProfile={showProfile}
              />
            )}
          </div>

          {/* Help Modal */}
          {helpDesk && <Help helpDesk={helpDesk} setHelpDesk={setHelpDesk} />}

          {/* RECENT HISTORY MODAL */}
          {history && <RecentHistory setHistory={setHistory} />}
        </div>
      )}
    </div>
  );
};

export default HeaderData;
