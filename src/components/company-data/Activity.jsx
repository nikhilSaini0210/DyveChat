import { Lock } from "lucide-react";
import React, { useEffect, useState } from "react";
import { IoIosArrowDown } from "react-icons/io";
import { MdMessage } from "react-icons/md";
import ProfileImg from "../../assets/images/png/profile.png";
import { useDispatch, useSelector } from "react-redux";
import { user } from "../../store/auth/slice";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { getWorkspaces } from "../../store/workspace/actions";
import { getWorkspaceProfile } from "../../store/workspaceProfile/actions";
import { fetchAllDms } from "../../store/messages/actions";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import ActivityLightImg from "../../assets/images/svg/activity-light.svg";
import { userRegisterToNotification } from "../../store/notificstion/notificationUserRegister";
import { useSocketNotificationReceiverEvents } from "../../service/Notification/useSocketNotificationReceiverEvents";

const Activity = () => {
  const { userInfo } = useSelector(user);
  const { workspaceInfo, success } = useSelector(selectedWorkspace);
  const dispatch = useDispatch();
  const { workspacesInfo } = useSelector(getAllWorkspaces);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { isUserToNotification } = useSelector(userRegisterToNotification);
  useSocketNotificationReceiverEvents({
    isUserToNotification,
    userInfo,
    workspaceProfileInfo,
  });

  // Sample activities array - replace with actual data from your Redux store
  const [activities, setActivities] = useState([
    {
      id: 1,
      name: "Anshul",
      mentionOne: "@aman",
      mentionTwo: "@nikhil saini",
      message: "Hello How Are You",
      time: "6:05PM",
      isOnline: true,
      profileImg: ProfileImg,
      channel: "team-internal",
      messageType: "Mention in",
    },
    {
      id: 2,
      name: "Anshul",
      mentionOne: "@aman",
      message: "Hello How Are You",
      time: "6:05PM",
      isOnline: true,
      profileImg: ProfileImg,
      channel: "team-internal",
      messageType: "Threads in",
    },
    {
      id: 3,
      name: "Anshul",
      mentionOne: "@aman",
      message: "Hello How Are You",
      time: "6:05PM",
      isOnline: true,
      profileImg: ProfileImg,
      channel: "team-internal",
      messageType: "Mention in",
    },
  ]);

  // Active filter state
  const [activeFilter, setActiveFilter] = useState("All");

  useEffect(() => {
    if (userInfo && !workspacesInfo) {
      dispatch(getWorkspaces(true));
    }
  }, [dispatch, userInfo]);

  useEffect(() => {
    if (success && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      if (!workspaceProfileInfo) {
        dispatch(getWorkspaceProfile(workspaceId));
      }
    }
  }, [success, workspaceInfo, dispatch]);

  return (
    <div className="flex md:h-full max-md:w-full max-md:h-[calc(100vh-161px)] max-md:overflow-y-scroll max-md:overflow-hidden">
      <div className="max-md:bg-white w-full md:border-r dark:max-md:bg-[#191B1E] md:max-w-[350px]">
        <div className="flex w-full sticky top-0 px-4 py-3 pl-2.5 md:pl-2 border-b z-10 bg-white dark:bg-[#191B1E] justify-between items-center">
          <button className="text-dark-900 dark:text-gray-700 text-start px-2 group py-0.5 hover:bg-[#dadadab0] hover:rounded-sm duration-100 font-cal-sans !border-b-[#2A282E] cursor-pointer leading-[133%] font-medium flex items-center tracking-wider dark:hover:bg-[#2A282E]">
            Activity
            <IoIosArrowDown className="relative top-px ml-1" />
          </button>
          <div className="flex items-center gap-2">
            <div className="text-xs font-bold text-dark-900 dark:text-gray-700 leading-[150%]">
              Unreads
            </div>
            <label className="relative inline-block w-7.5 h-[16px] text-[17px]">
              <input type="checkbox" className="opacity-0 w-0 h-0 peer" />
              <span className="absolute top-0 left-0 right-0 bottom-0 !bg-transparent border !border-gray-700 rounded-full transition duration-400 cursor-pointer peer-checked:bg-dark-800 peer-checked:border-blue-600"></span>
              <span className="absolute left-[3.70px] cursor-pointer top-[8px] -translate-y-1/2 size-[10px] bg-gray-700 rounded-full transition duration-400 peer-checked:translate-x-3 peer-checked:bg-[#BDA8C4]"></span>
            </label>
            {/* <MdEditSquare className="text-white text-xl" /> */}
            {/* <div className="ml-1 p-1 duration-300 cursor-pointer hover:bg-[#ffffff14] rounded-sm">
              <DirectMessagesEditIcon />
            </div> */}
          </div>
        </div>
        <div className="flex items-center gap-2 px-3.5 my-3">
          {["All", "@Mentions", "Threads"].map((filter) => (
            <button
              key={filter}
              className={`cursor-pointer text-xs px-3 border py-0.5 text-black rounded-sm ${
                activeFilter === filter ? "bg-white border" : "bg-[#dadadab0]"
              } ${filter === "Threads" ? "flex items-center gap-1" : ""}`}
              onClick={() => setActiveFilter(filter)}
            >
              {filter === "Threads" && <MdMessage size={12} />}
              {filter}
            </button>
          ))}
        </div>
        <div className="scrollbar w-full md:max-w-[350px] md:overflow-y-scroll md:h-[calc(100vh-161px)]">
          {/* Mapping through activities array */}
          {activities
            .filter((activity) => {
              if (activeFilter === "All") return true;
              if (activeFilter === "@Mentions")
                return activity.messageType.includes("Mention");
              if (activeFilter === "Threads")
                return activity.messageType.includes("Threads");
              return true;
            })
            .map((activity) => (
              <div
                key={activity.id}
                className="cursor-pointer w-full text-start px-4 py-3 hover:bg-[#d1d2d326] border-t border-t-[#f9edff38] border-b- 
              [#f9edff38]"
              >
                <span>
                  <p className="flex items-center gap-1 dark:text-white text-dark-900 leading-[100%] text-xs mb-[2px]">
                    {activity.messageType} <Lock size={10} />
                    {activity.channel}
                  </p>
                  <div className="flex justify-between gap-4 mt-2">
                    <div className="flex items-center gap-3">
                      {activity.messageType === "Threads in" ? (
                        <div className="size-9 relative">
                          <img
                            width={24}
                            height={24}
                            src={activity.profileImg}
                            alt="profile image"
                          />
                          <img
                            width={24}
                            height={24}
                            src={activity.profileImg}
                            alt="profile image"
                            className="absolute bottom-0 right-0"
                          />
                        </div>
                      ) : (
                        <div className="relative z-0 w-9 h-9">
                          <img
                            width={36}
                            height={36}
                            src={activity.profileImg}
                            alt="profile image"
                            className="w-full"
                          />
                          {activity.isOnline && (
                            <span className="bg-green-600 rounded-sm size-3 absolute -bottom-1 -right-1"></span>
                          )}
                        </div>
                      )}
                      <span className="max-w-[166px]">
                        <p className="dark:text-white text-dark-900 font-bold leading-[100%] text-sm capitalize">
                          {activity.name}
                        </p>
                        {activity.messageType === "Threads in" && (
                          <div className="dark:text-[#f9edffcc] text-gray-500 text-xs whitespace-nowrap mt-1">
                            you are replying to
                          </div>
                        )}
                        <p className="font-normal text-gray-600 dark:text-[#f9edffcc] text-sm truncate leading-[100%] mt-2">
                          <span className="text-blue-500 bg-[#1264a321]">
                            {activity.mentionOne}
                          </span>{" "}
                          <span className="text-blue-500 bg-[#1264a321]">
                            {activity.mentionTwo}
                          </span>{" "}
                          {activity.message}
                        </p>
                      </span>
                    </div>
                    <span className="dark:text-[#f9edffcc] text-gray-500 text-xs ml-2 whitespace-nowrap">
                      {activity.time}
                    </span>
                  </div>
                </span>
              </div>
            ))}
        </div>
      </div>
      <div className="w-full max-md:hidden h-screen dark:bg-[#191B1E] flex items-center justify-center">
        <img
          src={ActivityLightImg}
          width={278}
          height={252}
          alt="direct messages"
        />
      </div>
    </div>
  );
};

export default Activity;
