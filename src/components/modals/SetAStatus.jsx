import React, { useEffect, useState } from "react";
import { motion, AnimatePresence, scale } from "framer-motion";
import StatusEmoji from "../../assets/images/png/in-meeting.png";
import { Laugh, Lock, Search, X } from "lucide-react";
import { FaDivide } from "react-icons/fa6";
import { useDispatch, useSelector } from "react-redux";
import { currentStatusChoices } from "../../store/statusupdate/slice";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { updateWorkspaceProfile } from "../../store/workspaceProfile/actions";
import {
  startUpdateProfile,
  workspaceProfile,
} from "../../store/workspaceProfile/slice";
import SpinLoader from "../common/Loader/SpinLoader";
import ProfileStatusSkeleton from "../common/Skeletons/ProfileStatusSkeleton";

const SetAStatus = ({ setStatus }) => {
  const modalVariants = {
    hidden: { opacity: 0 }, // Start off-screen to the right
    visible: { opacity: 1 }, // Slide into view
    exit: { opacity: 0 }, // Slide out to the right
  };
  const { currentStatusInfo, startLoading } = useSelector(currentStatusChoices);
  const [statuses, setStatuses] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const dispatch = useDispatch();
  const { workspaceProfileInfo, updateLoading, success } =
    useSelector(workspaceProfile);
  const [inputStatus, setInputStatus] = useState("");

  // const statuses = [
  //   {
  //     emoji: "📅", // You can replace with emoji image path if needed
  //     title: "In a meeting",
  //     duration: "1 hour",
  //   },
  //   {
  //     emoji: "🚌",
  //     title: "Commuting",
  //     duration: "30 minutes",
  //   },
  //   {
  //     emoji: "🥴",
  //     title: "Out sick",
  //     duration: "Today",
  //   },
  //   {
  //     emoji: "🌴",
  //     title: "Vacationing",
  //     duration: "Don’t clear",
  //   },
  //   {
  //     emoji: "🏡",
  //     title: "Working remotely",
  //     duration: "Today",
  //   },
  // ];

  const autometicallyUpdate = [
    {
      emoji: "📅", // You can replace with emoji image path if needed
      title: "In a meeting",
      duration: "Based on your google calander",
    },
  ];

  const onUpdateStatus = () => {
    if (workspaceInfo) {
      if (selectedStatus) {
        dispatch(startUpdateProfile());
        const statusSent = `${selectedStatus.emoji} ${selectedStatus.title}`;

        const updatedProfile = {
          workspaceId: workspaceInfo?._id,
          updates: {
            userDisplay: {
              userCurrentStatus: statusSent,
            },
          },
        };
        dispatch(updateWorkspaceProfile(updatedProfile));
      } else {
        if (
          inputStatus !== workspaceProfileInfo?.userDisplay?.userCurrentStatus
        ) {
          const updatedProfile = {
            workspaceId: workspaceInfo?._id,
            updates: {
              userDisplay: {
                userCurrentStatus: inputStatus,
              },
            },
          };
          dispatch(updateWorkspaceProfile(updatedProfile));
        }
      }
    }
  };

  const statusesDefaults = () => {
    const convertedStatuses =
      currentStatusInfo &&
      currentStatusInfo.length > 0 &&
      currentStatusInfo.map((status) => {
        const [emoji, ...textParts] = status.split(" ");
        const title = textParts.join(" ");
        return {
          emoji,
          title,
          duration: "1 hour",
        };
      });

    setStatuses(convertedStatuses);
  };

  useEffect(() => {
    if (workspaceProfileInfo) {
      const st =
        workspaceProfileInfo?.userDisplay?.userCurrentStatus !== "active"
          ? workspaceProfileInfo?.userDisplay?.userCurrentStatus
          : "";

      setInputStatus(st);
    }
  }, [workspaceProfileInfo]);

  useEffect(() => {
    if (currentStatusInfo) {
      statusesDefaults();
    }
  }, [currentStatusInfo]);

  useEffect(() => {
    if (success) {
      setSelectedStatus(null);
    }
  }, [success]);

  return (
    <AnimatePresence>
      <div className="fixed top-0 left-0 p-6 w-full h-screen z-[60] flex items-center justify-center">
        {/* OVERLAY */}
        <motion.div
          className="absolute top-0 left-0 bg-black opacity-50 w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => {
            setStatus(false);
            setSelectedStatus(false);
          }}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="relative z-[61] dark:bg-[#1A1D21] bg-[#F8F8F8] overflow-y-auto rounded-md max-lg:w-full lg:max-w-[580px] w-full !pr-0 max-h-[476px] scrollbar"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          {selectedStatus ? (
            <div className="w-full">
              <div className="w-full sm:py-4 py-3 md:py-5 px-3 md:px-5 lg:px-7">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-dark-900 dark:text-white text-lg font-semibold">
                    Set a status
                  </p>
                  <X
                    className="text-dark-900 dark:text-white cross-hover-effect cursor-pointer"
                    onClick={() => setSelectedStatus(null)}
                  />
                </div>

                <div className="flex items-center h-11 gap-2 border border-[#666] rounded-lg px-2 py-1 mb-4">
                  <span className="text-xl">{selectedStatus.emoji}</span>
                  <input
                    type="text"
                    className="bg-transparent text-dark-900 dark:text-white outline-none w-full"
                    value={selectedStatus.title}
                  />
                </div>

                {/* <div className="mb-4">
                  <label className="text-dark-900 dark:text-white text-[13px] sm:text-sm mb-1 block">
                    Remove status after...
                  </label>
                  <select className="w-full h-11 outline-none bg-transparent dark:bg-[#1A1D21] border text-dark-900 dark:text-white px-2 py-1 rounded-md">
                    <option>30 minutes</option>
                    <option>1 hour</option>
                    <option>Today</option>
                    <option>Don't clear</option>
                  </select>
                </div> */}

                {/* <div className="flex items-center gap-2 mb-4">
                  <input
                    type="checkbox"
                    id="pause"
                    className="accent-[#1264a3]"
                  />
                  <label
                    htmlFor="pause"
                    className="text-dark-900 dark:text-white text-[13px] sm:text-sm"
                  >
                    Pause notifications
                  </label>
                </div> */}
                <div className="flex gap-4 mt-8 justify-end w-full">
                  <button
                    className="border px-4 cursor-pointer dark:hover:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:hover:text-white text-sm dark:bg-white dark:text-dark-900 flex justify-center"
                    onClick={() => setSelectedStatus(null)}
                  >
                    Cancel
                  </button>
                  <button
                    onClick={onUpdateStatus}
                    className="border px-6 cursor-pointer dark:bg-[#1280C4] bg-dark-900 text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 hover:bg-transparent dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
                  >
                    {updateLoading ? <SpinLoader /> : "Save"}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="flex justify-between sm:py-4 py-3 pb-2 md:py-5 px-3 md:px-5 md:pr-3 lg:px-7 lg:pr-5 dark:bg-[#1A1D21] bg-[#F8F8F8] sticky top-0">
                <div className="text-dark-900 dark:text-[#d1d2d3] dar flex items-center gap-1.5 text-lg md:text-xl lg:text-[22px] font-bold">
                  Set a status
                </div>
                <X
                  className="size-6 cursor-pointer lg:size-8 text-dark-900 cross-hover-effect dark:text-[#d1d2d3]"
                  onClick={() => setStatus(false)}
                />
              </div>
              <div className="px-3 md:px-5 lg:px-7 pt-2 ">
                <div className="h-11 focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border flex gap-1.5 items-center px-2 rounded-lg w-full !border-[#797c8180]">
                  {inputStatus === "" && (
                    <Laugh className="size-4 text-[#9B9B9B]" />
                  )}
                  <input
                    value={inputStatus}
                    className="w-full placeholder:text-[#9B9B9B] font-medium outline-none border-none text-[13px]"
                    placeholder="What's your status?"
                    type="text"
                    onChange={(e) => setInputStatus(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <h2 className="text-xs px-3 md:px-5 lg:px-7 font-bold text-[#1d1c1db3] dark:text-[#d1d2d3b3] pt-5 pb-1">
                  For {workspaceInfo?.name}
                </h2>
                {/* adds */}
                {startLoading ? (
                  <ProfileStatusSkeleton />
                ) : (
                  statuses.map((status, index) => (
                    <div
                      key={index}
                      onClick={() => setSelectedStatus(status)}
                      className="flex mt-1 items-center px-3 md:px-5 lg:px-7 hover:bg-[#1264a3] group py-1 duration-300 gap-2.5 cursor-pointer"
                    >
                      {status.emoji}
                      <p className="text-dark-900 dark:text-[#d1d2d3] group-hover:text-white font-bold text-[13px] sm:text-sm">
                        {status.title}
                      </p>
                      <p className="bg-[#1d1c1db3] dark:bg-[#d1d2d3] group-hover:bg-white h-[2px] w-3"></p>
                      <p className="text-[#1d1c1db3] dark:text-[#e8e8e8b3] group-hover:text-white">
                        {status.duration}
                      </p>
                    </div>
                  ))
                )}
              </div>
              <div>
                <h2 className="text-xs px-3 md:px-5 lg:px-7 font-bold text-[#1d1c1db3] dark:text-[#d1d2d3b3] pt-5 pb-1">
                  Autometically updates
                </h2>
                {autometicallyUpdate.map((status, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectedStatus(status)}
                    className="flex mt-1 items-center px-3 md:px-5 lg:px-7 hover:bg-[#1264a3] group py-1 duration-300 gap-2.5 cursor-pointer"
                  >
                    {status.emoji}
                    <p className="text-dark-900 dark:text-[#d1d2d3] group-hover:text-white dar font-bold text-[13px] sm:text-sm">
                      {status.title}
                    </p>
                    <p className="bg-[#1d1c1db3] dark:bg-[#d1d2d3] group-hover:bg-white h-[2px] w-3"></p>
                    <p className="text-[#1d1c1db3] dark:text-[#e8e8e8b3] group-hover:text-white">
                      {status.duration}
                    </p>
                  </div>
                ))}
              </div>
              <div className="flex gap-4 py-4 justify-end w-full px-3 md:px-5 lg:px-7 dark:bg-[#1A1D21] bg-[#F8F8F8] sticky bottom-0">
                <button
                  className="border px-4 cursor-pointer dark:hover:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:hover:text-white text-sm dark:bg-white dark:text-dark-900 flex justify-center"
                  onClick={() => setStatus(false)}
                >
                  Cancel
                </button>
                <button
                  onClick={onUpdateStatus}
                  className="border px-6 cursor-pointer dark:bg-[#1280C4] bg-dark-900 text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 hover:bg-transparent dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
                >
                  {updateLoading ? <SpinLoader /> : "Save"}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SetAStatus;
