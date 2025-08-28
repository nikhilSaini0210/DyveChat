import React, { useEffect, useState } from "react";
import PageLogo from "../../assets/images/png/page-logo.png";
import { Link } from "react-router-dom";
import GetStartedImg from "../../assets/images/png/chatting-b-w.jpg";
import ProfileImg from "../../assets/images/png/profile.png";
import EmployImgOne from "../../assets/images/png/profile-employ-one.jpg";
import EmployImgTwo from "../../assets/images/png/profile-employ-two.jpg";
import { FaArrowRight } from "react-icons/fa";
import { CiSearch } from "react-icons/ci";
import { RiGlobalLine } from "react-icons/ri";
import SlackDarkIcon from "../../assets/images/svg/slack-icon.svg";
import { useDispatch, useSelector } from "react-redux";
import {
  getPendingInvites,
  getSingleWorkSpace,
  getWorkspaces,
} from "../../store/workspace/actions";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { UserPlus } from "lucide-react";
import { logoutUser } from "../../store/auth/actions";
import { pendingInvites } from "../../store/workspace/pendingInvitesSlice";
import { navigateTo } from "../../utilis/navigationRef";
import { user } from "../../store/auth/slice";
import GetStartedSkeleton from "../common/Skeletons/GetStartedSkeleton";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { COOKIES_KEYS } from "../../service/config";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
} from "../../utilis/localStorage";
import { showNotification } from "../../service/Notification/notificationToast";
import PermissionModal from "../common/PermissionModal ";

const GetStarted = () => {
  const { userInfo } = useSelector(user);
  const dispatch = useDispatch();
  const { workspacesInfo, loading } = useSelector(getAllWorkspaces);
  const { invites, loading: pLoading } = useSelector(pendingInvites);
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(true);
  const [isOpenModel, setIsOpenModel] = useState(false);

  const handleDifferentEmail = async () => {
    if (userInfo) {
      await removeLocalStorageItem(COOKIES_KEYS.EMAIL_INVITED);
      dispatch(logoutUser({ userId: userInfo._id }));
    }
  };

  const onGetSingleWorkSpace = async (item) => {
    if (item?.workspaceCurrentStatus === "freezed") {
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
      await removeLocalStorageItem(COOKIES_KEYS.EMAIL_INVITED);
    }
  };

  const onCreateWorkspace = () => {
    if (userInfo) {
      if (userInfo?.createdByAdmin) {
        setIsOpenModel(true);
        return;
      }
      navigateTo("/create-workspace");
    }
  };

  const onChangeEmail = async () => {
    if (userInfo) {
      await removeLocalStorageItem(COOKIES_KEYS.EMAIL_INVITED);
      dispatch(logoutUser({ userId: userInfo._id }));
    }
  };

  const onJoin = async (invite) => {
    await removeLocalStorageItem(COOKIES_KEYS.EMAIL_INVITED);
    navigateTo("/accept-invite", { invite });
  };

  const onCheckShowCreateWorkspace = async () => {
    const acceptInvite = await getLocalStorageItem(COOKIES_KEYS.EMAIL_INVITED);
    if (acceptInvite === COOKIES_KEYS.EMAIL_INVITED_VALUE) {
      setShowCreateWorkspace(true);
    } else {
      setShowCreateWorkspace(false);
    }
  };

  useEffect(() => {
    onCheckShowCreateWorkspace();
  }, []);

  useEffect(() => {
    if (userInfo) {
      dispatch(getWorkspaces(false));
      dispatch(getPendingInvites());
    }
  }, [dispatch, userInfo]);

  return (
    <div>
      <div className="bg-[#ffff]  border-b !border-[#000] dark:bg-dark-600 py-12 mb-14 relative">
        <div className="max-w-[848px] px-4 md:px-6 w-full mx-auto">
          <div>
            <img
              className="mx-auto w-14"
              width={102}
              height={26}
              src={PageLogo}
              alt="slack logo"
            />
            <div className="bg-[#000] text-white text-ellipsis overflow-hidden whitespace-nowrap mt-6 rounded-[50px] h-8 max-w-[310px] mx-auto text-dark-900 leading-[133%] text-xs flex items-center justify-center gap-1 px-2">
              Confirmed as{" "}
              <span className="font-bold truncate max-w-[150px] inline-block">
                {userInfo?.email}
              </span>
              <span className="cursor-pointer" onClick={onChangeEmail}>
                Change
              </span>
            </div>
          </div>
          {!showCreateWorkspace && (
            <div className="flex items-center gap-8 lg:gap-12 mt-8 md:mt-10 lg:mt-5 pb-5 max-lg:flex-col">
              <div className="lg:max-w-[405px]">
                <h2 className="font-sans leading-[110%] text-dark-900 dark:text-white text-2xl md:text-2xl lg:text-3xl">
                  Create a new chat Workspace
                </h2>
                <p className="sm:text-sm text-sm md:text-sm leading-[150%] text-dark-900 dark:text-white mt-2 sm:mt-3">
                  <b>DYVE</b> chat gives your team a home — a place where they
                  can talk and work together. To create a new workspace, click
                  the button below.
                </p>
                <button
                  className="border px-4 cursor-pointer bg-dark-900 dark:bg-[#1280C4] hover:text-dark-900 hover:bg-transparent duration-300 py-2 rounded-lg font-bold text-white dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 w-full mt-5"
                  onClick={onCreateWorkspace}
                >
                  Create a Workspace
                </button>
                <p className="text-xs dark:text-white text-[#616061] mt-5">
                  By continuing, you’re agreeing to our Main Services Agreement
                  User Terms of Service and Slack Supplemental Terms .
                  Additional disclosures are available in our Privacy Policy and
                  Cookie Policy{" "}
                </p>
              </div>
              <div className="max-lg:w-full max-lg:hidden">
                <img
                  className="max-lg:w-full"
                  width={351}
                  height={292}
                  src={GetStartedImg}
                  alt="get started"
                />
              </div>
            </div>
          )}
        </div>
        {!showCreateWorkspace && (
          <div className="size-14 md:size-[70px] border !border-[#000] rounded-full bg-white text-[#000] font-bold flex items-center justify-center absolute -bottom-9 -translate-x-1/2 left-1/2">
            OR
          </div>
        )}
      </div>
      {loading || pLoading ? (
        <GetStartedSkeleton />
      ) : (
        workspacesInfo &&
        workspacesInfo?.workspaces.length > 0 && (
          <div className="mt-3 px-4 max-w-[632px] mx-auto w-full">
            <h2 className="leading-[150%] font-sans mb-4 text-dark-900 dark:text-white uppercase font-extrabold pt-6 text-lg">
              Open a workspace
            </h2>
            <div className="shadow-[0_4px_12px_#0000001a] overflow-hidden dark:bg-dark-900 dark:rounded-md dark:!border-[#35373B] !border-[#000] dark:border  rounded-lg border">
              <div className="px-4 lg:px-6 h-14  text-dark-900 dark:text-white flex gap-1 items-center border-b dark:!border-[#35373B] !border-[#000] max-sm:text-sm">
                Workspaces for{" "}
                <span className="font-bold">
                  {userInfo?.email ?? "aman@justgetleads.com"}
                </span>
              </div>
              {workspacesInfo &&
                workspacesInfo?.workspaces?.map((workspace, index) => (
                  <div
                    key={index}
                    className=" group dark:hover:bg-dark-700 hover:bg-[#F8F8F8] duration-300"
                    onClick={() => onGetSingleWorkSpace(workspace)}
                  >
                    <div
                      className={`${
                        index === workspacesInfo.workspaces.length - 1 &&
                        "border-b-0"
                      } flex items-center w-full px-4 py-2 cursor-pointer border-b dark:!border-[#35373B] !border-[#000]`}
                    >
                      <div className="flex items-start gap-3 w-full">
                        <img
                          width={44}
                          height={44}
                          className="rounded-md"
                          src={workspace?.logo?.url ?? ProfileImg}
                          alt="profile image"
                        />
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center">
                              <h3 className="leading-[100%] text-dark-900 dark:text-white font-bold sm:text-base text-sm md:text-lg">
                                {workspace?.name}
                              </h3>
                              <div
                                className={`ml-5 px-2 py-0.5 rounded-[4px] text-xs font-semibold
    ${
      workspace.workspaceCurrentStatus === "freezed"
        ? "bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200"
        : "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
    }
  `}
                              >
                                {workspace.workspaceCurrentStatus === "freezed"
                                  ? "freezed"
                                  : "active"}
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <div className="flex -space-x-2">
                                {workspace?.members?.map((mem, index) => (
                                  <div
                                    key={index}
                                    className="relative group hover:z-10 transition-all duration-300"
                                  >
                                    <img
                                      className="size-5 rounded-md border border-white shadow-md group-hover:scale-110 transition-transform duration-300"
                                      src={
                                        mem?.userDisplay?.avatar || EmployImgOne
                                      }
                                      alt="member"
                                    />
                                  </div>
                                ))}
                              </div>

                              <p className="text-xs text-dark-900 dark:text-white">
                                {workspace?.members?.length} Members
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                      {workspace?.workspaceCurrentStatus !== "freezed" && (
                        <div className="flex items-center gap-2">
                          <span className="text-[15px] leading-[142%] text-[#000] dark:text-blue-500 opacity-0 duration-300 group-hover:opacity-100">
                            Open
                          </span>
                          <FaArrowRight className="  dark:group-hover:text-blue-500 dark:text-white text-black" />
                        </div>
                      )}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )
      )}

      {invites && invites.length > 0 && (
        <div className="max-w-[632px] w-full mx-auto mt-8 px-4">
          <h2 className="text-lg font-bold mb-3">Accept an invitation</h2>
          {/* Invitation Box */}
          <div className="shadow-[0_4px_12px_#0000001a] dark:bg-dark-900 dark:rounded-md max-w-[600px] mx-auto w-full border rounded-md">
            <div className="px-4 lg:px-6 h-14 text-dark-900 dark:text-white flex gap-1 items-center border-b max-sm:text-sm">
              Invitation for{" "}
              <span className="font-bold">
                {userInfo?.email ?? "aman@justgetleads.com"}
              </span>
            </div>

            {invites.map((invite, index) => (
              <div key={index}>
                <div className="flex justify-between items-center px-4 pt-4 pb-1">
                  <div className="flex gap-4 items-center">
                    <div className="text-sm dark:text-white text-[#1d1c1db3] font-semibold flex items-center gap-1">
                      <UserPlus size={16} />
                      Invited by {invite?.workspace?.createdBy?.email}
                    </div>
                  </div>
                </div>

                {/* Workspace Info */}
                <div className="flex items-center w-full py-4 px-4 pt-3">
                  <div className="flex items-center gap-3 w-full">
                    <img
                      className="w-10 h-10 bg-gray-500 flex items-center justify-center rounded"
                      src={invite?.workspace?.logo?.url}
                      alt="logo"
                    />
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="leading-[100%] text-dark-900 mb-0.5 dark:text-white font-bold sm:text-base text-sm md:text-lg">
                          {invite?.workspace?.name}
                        </h3>
                        <div className="flex items-center gap-1">
                          {/* <div className="flex items-center">
                            {invite?.workspace?.memberAvatars.map(
                              (avatar, index) => (
                                <img
                                  key={index}
                                  className="rounded-sm border !border-white"
                                  width={20}
                                  height={20}
                                  src={
                                    avatar?.avatar
                                      ? avatar?.avatar
                                      : EmployImgOne
                                  }
                                  alt="employ img"
                                />
                              )
                            )}
                          </div> */}
                          <div className="flex -space-x-2">
                            {invite?.workspace?.memberAvatars.map(
                              (avatar, index) => (
                                <div
                                  key={index}
                                  className="relative group hover:z-10 transition-all duration-300"
                                >
                                  <img
                                    className="size-5 cursor-pointer rounded-md border border-white shadow-md group-hover:scale-110 transition-transform duration-300"
                                    width={20}
                                    height={20}
                                    src={
                                      avatar?.avatar
                                        ? avatar?.avatar
                                        : EmployImgOne
                                    }
                                    alt="employ img"
                                  />
                                </div>
                              )
                            )}
                          </div>
                          <p className="text-xs text-[#FFF]">
                            {invite?.workspace?.memberCount} Members
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => onJoin(invite)}
                    className="border px-4 cursor-pointer bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-lg font-bold hover:bg-transparent hover:text-dark-900 dark:text-white text-sm  dark:hover:bg-white dark:hover:text-dark-900"
                  >
                    Join
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      <div className="px-4">
        <div className="p-3 sm:p-4 lg:p-6 dark:bg-dark-900 bg-[#f8f8f8] mt-6 rounded-xl flex items-center max-w-[600px] w-full mx-auto justify-between">
          <div className="text-dark-900 dark:text-white flex items-center gap-1 text-xs sm:text-sm">
            <CiSearch className="text-dark-900 dark:text-white" />
            Not seeing your workspace?
          </div>
          <button
            onClick={handleDifferentEmail}
            className="border px-4 cursor-pointer bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-lg font-bold hover:bg-transparent hover:text-dark-900 dark:text-white text-sm  dark:hover:bg-white dark:hover:text-dark-900"
          >
            Try a Different Email
          </button>
        </div>
      </div>
      <div className="flex items-center flex-wrap gap-3 sm:gap-4 md:gap-6 justify-center py-6">
        <Link
          className="text-[#696969] dark:text-white hover:text-dark-900 dark:hover:text-[#1264a3] duration-300 text-sm"
          to="/home"
        >
          Privacy & Terms
        </Link>
        <Link
          className="text-[#696969] dark:text-white hover:text-dark-900 dark:hover:text-[#1264a3] duration-300 text-sm"
          to="/home"
        >
          Contact Us
        </Link>
        {/* <Link
          className="text-[#696969] flex items-center gap-2 dark:text-white text-sm"
          to="/home"
        >
          <RiGlobalLine /> Change region
        </Link> */}
      </div>
      {isOpenModel && (
        <PermissionModal
          isOpen={isOpenModel}
          onClose={() => setIsOpenModel(false)}
        />
      )}
    </div>
  );
};

export default GetStarted;
