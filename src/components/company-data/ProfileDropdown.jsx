import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { IoIosArrowForward } from "react-icons/io";
import { MdEmojiEmotions } from "react-icons/md";
import ProfileImage from "../../assets/images/png/profile.png";
import { useDispatch, useSelector } from "react-redux";
import { logoutUser } from "../../store/auth/actions";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import {
  startUpdateProfile,
  workspaceProfile,
} from "../../store/workspaceProfile/slice";
import ProfileModals from "../modals/ProfileModals";
import SetAStatus from "../modals/SetAStatus";
import { getCurrentStatusChoices } from "../../store/statusupdate/actions";
import { setProfileUnsuccess } from "../../store/profile/slice";
import { startGetStatus } from "../../store/statusupdate/slice";
import { updateWorkspaceProfile } from "../../store/workspaceProfile/actions";
import SpinLoader from "../common/Loader/SpinLoader";

// Animation variants
const modalVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

const ProfileDropdown = ({
  setShowPreferencesModal,
  setIsDropdownOpen,
  setShowProfile,
}) => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.user);
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { workspaceProfileInfo, success, updateLoading } =
    useSelector(workspaceProfile);
  const [status, setStatus] = useState(false);

  const handleSignOut = async () => {
    if (userInfo) {
      dispatch(logoutUser({ userId: userInfo._id }));
    }
  };

  const handleShowProfile = () => {
    setShowProfile(true);
    setIsDropdownOpen(false)
  };

  const handleStatus = () => {
    if (workspaceInfo) {
      dispatch(startGetStatus());
      dispatch(setProfileUnsuccess());
      dispatch(getCurrentStatusChoices(workspaceInfo._id));
      setStatus(true);
    }
  };

  const isCurrentStatus =
    workspaceProfileInfo?.userDisplay?.userCurrentStatus === "active" ||
    workspaceProfileInfo?.userDisplay?.userCurrentStatus === "";

  const onUpdateStatus = () => {
    if (workspaceInfo) {
      dispatch(startUpdateProfile());

      const updatedProfile = {
        workspaceId: workspaceInfo?._id,
        updates: {
          userDisplay: {
            userCurrentStatus: "",
          },
        },
      };
      dispatch(updateWorkspaceProfile(updatedProfile));
    }
  };

  useEffect(() => {
    if (success) {
      setStatus(false);
    }
  }, [success]);

  return (
    <AnimatePresence>
      <motion.div
        key="dropdown"
        className="absolute top-11 right-0 bg-[#F8F8F8] shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] dark:bg-[#222529] !border-[#dcdcdc9f] dark:!border-[#382C3B] border pt-4 !pb-1 rounded-md z-50 w-[250px] sm:w-[300px] text-sm"
        variants={modalVariants}
        initial="hidden"
        animate="visible"
        exit="exit"
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <div className="pb-3 flex gap-3 px-4 items-center">
          <img
            className="w-[42px] h-[42px] rounded-md object-cover"
            src={
              workspaceProfileInfo
                ? workspaceProfileInfo?.userDisplay?.avatar
                : ProfileImage
            }
            width={42}
            height={42}
            alt="profile"
          />
          <div>
            <h1 className="font-bold leading-[126%] capitalize text-base max-w-[167px] overflow-hidden text-ellipsis text-nowrap">
              {workspaceProfileInfo
                ? workspaceProfileInfo?.userDisplay?.name
                : "Ansul"}
            </h1>
            <div className="text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1 mt-1">
                <p className="size-2.5 rounded-sm text-sm leading-[100%] bg-green-600"></p>
                Active
              </div>
            </div>
          </div>
        </div>

        <div className="pt-1.5 pb-1 sm:pt-2">
          <div className="max-sm:px-3">
            <button
              className="w-full sm:max-w-[250px] dark:hover:!border-white sm:mx-4 border border-[#DCDCDC] bg-white rounded-md flex items-center gap-3 h-8 px-2 text-left py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer dark:bg-dark-600 text-sm group"
              onClick={handleStatus}
            >
              {!isCurrentStatus ? (
                workspaceProfileInfo?.userDisplay?.userCurrentStatus
              ) : (
                <>
                  <MdEmojiEmotions /> Update your status
                </>
              )}
            </button>
          </div>
          {!isCurrentStatus && (
            <>
              <button
                onClick={onUpdateStatus}
                disabled={updateLoading}
                className="w-full text-left px-4 py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
              >
                {updateLoading ? (
                  <div className="flex items-center justify-center">
                    <SpinLoader />
                  </div>
                ) : (
                  "Clear status"
                )}
              </button>
            </>
          )}

          {/* <button className="w-full text-left px-4 py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
            Set yourself as <span className="font-semibold">away</span>
          </button> */}
          {/* <div className="flex justify-between items-center px-4 py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm">
            <span>Pause notifications</span>
            <IoIosArrowForward className="font-normal" />
          </div> */}
        </div>

        {/* <hr className="border-t border-[#dcdcdc] dark:border-dark-600" /> */}

        <div>
          <button
            onClick={handleShowProfile}
            className="w-full text-left py-1.5 sm:py-2 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
          >
            Profile
          </button>
          <button
            className="w-full text-left py-1.5 sm:py-2 px-4 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
            onClick={() => {
              setShowPreferencesModal(true);
              setIsDropdownOpen(false);
            }}
          >
            Preferences
          </button>
        </div>

        <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />

        <button
          onClick={handleSignOut}
          className="w-full text-left px-4 py-1.5 sm:py-2 hover:bg-dark-900 dark:hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
        >
          Sign out of {workspaceInfo?.name}
        </button>
        {status && <SetAStatus setStatus={setStatus} />}
      </motion.div>
    </AnimatePresence>
  );
};

export default ProfileDropdown;
