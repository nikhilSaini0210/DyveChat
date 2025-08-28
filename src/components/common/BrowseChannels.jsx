import React, { useState, useEffect, useRef } from "react";
import {
  X,
  ChevronDown,
  Lock,
  SearchIcon,
  Hash,
  Archive,
  Globe,
  Check,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  myChannels,
  startArchiveChannel,
} from "../../store/channels/mychannelsSlice";
import { fetchChannelSuccess } from "../../store/channels/channelSlice";
import { navigateTo } from "../../utilis/navigationRef";
import CreateChannels from "../modals/CreateChannels";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { allDms } from "../../store/messages/dmsSlice";
import { profile } from "../../store/profile/slice";
import { getWorkspaces } from "../../store/workspace/actions";
import { getWorkspaceProfile } from "../../store/workspaceProfile/actions";
import { fetchAllDms } from "../../store/messages/actions";
import {
  archiveChannel,
  getOwnChannels,
  unArchiveChannel,
} from "../../store/channels/actions";
import FullPageLoader from "./Loader/FullPageLoader";
import BrowseCreateChannel from "../modals/BrowseCreateChannel";
import DeleteChannel from "../modals/DeleteChannel";
import { clearFetchMembers } from "../../store/channels/channelMembersSlice";
import { useSocketNotificationReceiverEvents } from "../../service/Notification/useSocketNotificationReceiverEvents";
import { user } from "../../store/auth/slice";
import { userRegisterToNotification } from "../../store/notificstion/notificationUserRegister";

const BrowseChannels = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const [searchQuery, setSearchQuery] = useState("");
  const [channelFilter, setChannelFilter] = useState("All channels");
  const [typeFilter, setTypeFilter] = useState("Any channel type");
  const [openDropdown, setOpenDropdown] = useState(null);
  const [sortOrder, setSortOrder] = useState("A to Z");
  const router = useNavigate();
  const [searchedChannels, setSearchedChannels] = useState([]);
  const [organize, setOrganize] = useState(true);
  const [channelsFlow, setShowChannelsFlow] = useState(true); // to show/hide the modal
  const [view, setView] = useState("create channel"); // trigger ChannelPopup right away
  const [channelInput, setChannelInput] = useState("");
  const [isPrivateChannel, setIsPrivateChannel] = useState(false);
  const [channelName, setChannelName] = useState(false);
  const {
    workspaceInfo,
    success,
    isLoading: selectedLoading,
  } = useSelector(selectedWorkspace);
  const { loading: allLoading, workspacesInfo } = useSelector(getAllWorkspaces);
  const { loading: wpLoading, workspaceProfileInfo } =
    useSelector(workspaceProfile);
  const {
    loading: mcLoading,
    channels: channelsLists,
    acLoading: isArchiveLoading,
  } = useSelector(myChannels);
  const { loading: adLoading, dms } = useSelector(allDms);
  const { loading: pLoading } = useSelector(profile);
  const [leaveChannel, setleaveChannel] = useState(false);
  const [channelData, setChannelData] = useState(null);
  const [isArch, setIsArch] = useState(null);
  const { userInfo } = useSelector(user);
  const { isUserToNotification } = useSelector(userRegisterToNotification);

  const { role } = workspaceProfileInfo || {};
  const isOwner = role === "owner" || role === "admin";

  useSocketNotificationReceiverEvents({
    isUserToNotification,
    userInfo,
    workspaceProfileInfo,
  });

  const handleLeaveChannel = (cData) => {
    setChannelData(cData);
    setleaveChannel(true);
    dispatch(clearFetchMembers());
  };

  const isLoading =
    pLoading ||
    allLoading ||
    wpLoading ||
    mcLoading ||
    adLoading ||
    selectedLoading;

  const sortOptions = [
    "A to Z",
    "Z to A",
    "Newest channel",
    "Oldest channel",
    "Most members",
    "Few members",
  ];

  const sortOptionsDropDown = () => {
    switch (sortOrder) {
      case sortOptions[0]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort((a, b) => a.name.localeCompare(b.name))
          );
        }
        break;

      case sortOptions[1]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort((a, b) => b.name.localeCompare(a.name))
          );
        }
        break;

      case sortOptions[2]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort(
              (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
            )
          );
        }
        break;

      case sortOptions[3]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort(
              (a, b) => new Date(a.createdAt) - new Date(b.createdAt)
            )
          );
        }
        break;

      case sortOptions[4]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort((a, b) => b.memberCount - a.memberCount)
          );
        }
        break;

      case sortOptions[5]:
        if (channelsLists && channelsLists?.length > 0) {
          setSearchedChannels(
            [...channelsLists].sort((a, b) => a.memberCount - b.memberCount)
          );
        }
        break;

      default:
        setSearchedChannels([]);
        break;
    }
  };

  useEffect(() => {
    if (sortOrder !== "") {
      sortOptionsDropDown();
    }
  }, [sortOrder]);

  const serachChannels = (e) => {
    setSearchQuery(e.target.value);
    const val = e.target.value;

    let filteredChannels = [];

    if (channelsLists && channelsLists.length > 0) {
      // Filter by search term
      filteredChannels = channelsLists.filter((channel) =>
        channel.name.toLowerCase().includes(val.toLowerCase())
      );

      // Apply archive filter unless explicitly looking for archived channels
      if (typeFilter !== "Archived") {
        filteredChannels = filteredChannels.filter(
          (channel) => !channel.isArchived
        );
      } else {
        // If Archived filter is selected, only show archived channels
        filteredChannels = filteredChannels.filter(
          (channel) => channel.isArchived
        );
      }
    }

    if (filteredChannels && filteredChannels.length > 0) {
      setSearchedChannels(
        [...filteredChannels].sort((a, b) => a.name.localeCompare(b.name))
      );
    } else {
      setSearchedChannels([]);
    }
  };

  const onClickOpeninHome = (channel) => {
    dispatch(fetchChannelSuccess(channel));
    const cwIds = { channelId: channel?.id, workspaceId: channel?.workspaceId };
    navigateTo(`/home/channel/${channel?.name}`, { cwIds });
  };

  useEffect(() => {
    if (channelsLists) {
      setSearchedChannels(channelsLists);
    }
  }, [channelsLists]);

  const allChannels = [
    { name: "backend", members: 4, joined: true, type: "Private" },
    { name: "bangalore2025", members: 9, joined: true, type: "Public" },
    { name: "chat-by-dyve", members: 6, joined: true, type: "External" },
    { name: "deep", members: 6, joined: true, type: "Private" },
    { name: "dev-aman", members: 3, joined: true, type: "Archived" },
  ];

  let filtered = allChannels.filter((c) => {
    const byJoined =
      channelFilter === "My channels"
        ? c.joined
        : channelFilter === "Other channels"
        ? !c.joined
        : true;
    const byType =
      typeFilter === "Any channel type" ? true : c.type === typeFilter;
    return byJoined && byType;
  });

  filtered = filtered.sort((a, b) => {
    switch (sortOrder) {
      case "A to Z":
        return a.name.localeCompare(b.name);
      case "Z to A":
        return b.name.localeCompare(a.name);
      case "Most members":
        return b.members - a.members;
      case "Fewest members":
        return a.members - b.members;
      case "Newest channel":
        return b.name.localeCompare(a.name); // mock logic
      case "Oldest channel":
        return a.name.localeCompare(b.name); // mock logic
      default:
        return 0;
    }
  });

  const dropdownRef = useRef(null);
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setWorkspaceOpen(false);
        setOrgOpen(false);
        setOpenDropdown(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const channelFilters = ["All channels"];
  const typeFilters = [
    "Any channel type",
    "public",
    "private",
    "Archived",
    // "External",
  ];

  const typeFiltersDropDown = () => {
    if (!channelsLists || channelsLists.length === 0) {
      setSearchedChannels([]);
      return;
    }

    switch (typeFilter) {
      case typeFilters[0]: // "Any channel type"
        // Show all non-archived channels by default
        setSearchedChannels(channelsLists.filter((c) => !c.isArchived));
        break;

      case typeFilters[1]: // "Public"
        setSearchedChannels(
          channelsLists.filter((c) => c.type === "public" && !c.isArchived)
        );
        break;

      case typeFilters[2]: // "Private"
        setSearchedChannels(
          channelsLists.filter((c) => c.type === "private" && !c.isArchived)
        );
        break;

      case typeFilters[3]: // "Archived"
        // Show only archived channels
        setSearchedChannels(channelsLists.filter((c) => c.isArchived));
        break;

      case typeFilters[4]: // "External"
        setSearchedChannels(
          channelsLists.filter((c) => c.type === "external" && !c.isArchived)
        );
        break;

      default:
        setSearchedChannels([]);
        break;
    }
  };

  useEffect(() => {
    if (typeFilter !== "") {
      typeFiltersDropDown();
    }
  }, [typeFilter]);

  useEffect(() => {
    if (workspaceInfo) {
      dispatch(getOwnChannels({ workspaceId: workspaceInfo?._id }));
    }
  }, [dispatch, workspaceInfo, workspaceInfo?._id]);

  const handleClickOutside = (e) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setOpenDropdown(null);
    }
  };

  const typeIcons = {
    public: (
      <Hash
        size={16}
        className={`"text-dark-900 dark:text-[#D1D2D3] ${
          openDropdown && "group-hover:text-white"
        }`}
      />
    ),
    private: (
      <Lock
        size={16}
        className={`"text-dark-900 dark:text-[#D1D2D3] ${
          openDropdown && "group-hover:text-white"
        }`}
      />
    ),
    Archived: (
      <Archive
        size={16}
        className={`"text-dark-900 dark:text-[#D1D2D3] ${
          openDropdown && "group-hover:text-white"
        }`}
      />
    ),
    External: (
      <Globe
        size={16}
        className={`"text-dark-900 dark:text-[#D1D2D3] ${
          openDropdown && "group-hover:text-white"
        }`}
      />
    ),
  };

  const handleOrganize = () => {
    setOrganize(false);
  };

  // const Dropdown = ({ label, options, current, setCurrent, id }) => (
  //   <>
  //     <div className="relative">
  //       <button
  //         className="flex items-center dark:text-white cursor-pointer gap-2 border px-3 py-2 sm:py-1 text-dark-900 font-semibold sm:font-bold rounded-md text-[10px] sm:text-[13px] leading-[144%] bg-white dark:bg-[#1A1D21]"
  //         onClick={() => setOpenDropdown(openDropdown === id ? null : id)}
  //       >
  //         {current} <ChevronDown size={14} />
  //       </button>
  //       <div
  //         className={`absolute z-10 mt-1 w-48 bg-white dark:bg-[#1A1D21] dark:text-white border rounded shadow text-sm transform transition-all duration-200 origin-top
  //       ${
  //         openDropdown === id
  //           ? "opacity-100 scale-100"
  //           : "opacity-0 scale-95 pointer-events-none"
  //       }
  //        ${id === "sort" ? "right-0" : ""}
  //       `}
  //       >
  //         {options.map((option) => (
  //           <div
  //             key={option}
  //             className={`capitalize px-3 py-2 flex group items-center gap-1 cursor-pointer hover:bg-[#1264a3] hover:text-white text-sm font-semibold ${
  //               current === option ? "text-[#1264a3] font-semibold" : ""
  //             }

  //           `}
  //             onClick={() => {
  //               setCurrent(option);
  //               setOpenDropdown(null);
  //             }}
  //           >
  //             {current === option ? (
  //               <Check className="size-4 group-hover:text-white" />
  //             ) : (
  //               typeIcons[option] || null
  //             )}{" "}
  //             {option}
  //           </div>
  //         ))}
  //       </div>
  //     </div>
  //   </>
  // );

  const Dropdown = ({ label, options, current, setCurrent, id }) => (
    <>
      <div
        className={`${
          openDropdown
            ? "fixed top-0 left-0 w-full h-full opacity-0 z-1 inline-block"
            : "hidden"
        } `}
        onClick={handleClickOutside}
      ></div>
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpenDropdown(openDropdown === id ? null : id)}
          className="dark:text-white cursor-pointer capitalize gap-2 border w-[170px] px-3 py-2 sm:py-1 text-dark-900 font-semibold sm:font-bold rounded-md flex justify-between items-center text-[10px] sm:text-[13px] leading-[144%] bg-white dark:bg-[#1A1D21]"
        >
          {current} <ChevronDown size={14} />
        </button>

        <div
          className={`absolute z-10 mt-1 w-48 bg-white dark:bg-[#1A1D21] dark:text-white border rounded shadow text-sm transform transition-all duration-200 origin-top
          ${
            openDropdown === id
              ? "opacity-100 scale-100"
              : "opacity-0 scale-95 pointer-events-none"
          }
          ${id === "sort" ? "right-0" : ""}
        `}
        >
          {options.map((option) => (
            <div
              key={option}
              className={`capitalize px-3 py-2 flex group items-center gap-1 group cursor-pointer hover:bg-[#1264a3] hover:text-white text-sm font-semibold ${
                current === option ? "text-[#1264a3] font-semibold" : ""
              }`}
              onClick={() => {
                setCurrent(option);
                setOpenDropdown(null);
              }}
            >
              {current === option ? (
                <Check className="size-4 group-hover:text-white" />
              ) : (
                typeIcons[option] || null
              )}
              {option}
            </div>
          ))}
        </div>
      </div>
    </>
  );

  useEffect(() => {
    if (!workspacesInfo) {
      dispatch(getWorkspaces(true));
    }
  }, [dispatch, workspacesInfo]);

  useEffect(() => {
    if (success && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      if (!workspaceProfileInfo) {
        dispatch(getWorkspaceProfile(workspaceId, true));
      }
      if (!channelsLists) {
        dispatch(getOwnChannels({ workspaceId, isRefresh: true }));
      }
      if (!dms) {
        const data = {
          workspaceId: workspaceId,
        };
        dispatch(fetchAllDms(data, true));
      }
    }
  }, [success, workspaceInfo, dispatch]);

  const handleCreateChannel = () => {
    setChannelName(true);
  };

  const archieveHandler = (obj) => {
    if (!obj) return;

    const data = {
      channelId: obj?.channelId || obj?._id,
      workspaceId: obj?.workspaceId,
      isNaviagte: false,
    };

    if (obj?.isArchived) {
      setIsArch(obj?._id);
      dispatch(startArchiveChannel());
      dispatch(unArchiveChannel(data));
    } else {
      setIsArch(obj?._id);
      dispatch(startArchiveChannel(true));
      dispatch(archiveChannel(data));
    }
  };

  useEffect(() => {
    if (!isArchiveLoading) {
      setIsArch(null);
    }
  }, [isArchiveLoading]);

  return (
    <div className="bg-[#F8F8F8] dark:bg-[#222529] w-full">
      {isLoading ? (
        <FullPageLoader />
      ) : (
        <>
          {/*HEADER  */}
          <div className="bg-[#F8F8F8] dark:bg-[#222529] border-b pb-4">
            <div className="flex px-3 mx-auto max-w-[968px] items-center justify-between w-full pt-4 pb-2 dark:border-gray-700">
              <h2 className="text-lg font-bold text-dark-900 dark:text-white">
                All channels
              </h2>
              {/* <button
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            onClick={onClose}
          >
            <X className="cursor-pointer" size={20} />
          </button> */}
            </div>
            {/* SEARCH */}
            <div className="px-3 pt-2 mx-auto max-w-[968px] w-full">
              <div className="bg-white focus-within:shadow-[0px_0px_1px_3px_#1264a3] duration-300 dark:bg-[#1A1D21] py-2 flex items-center gap-2 px-2 rounded-lg border">
                <SearchIcon className="size-5 text-[#5D5D5D]" />
                <input
                  className="placeholder:text-[#5D5D5D] w-full outline-none text-sm"
                  placeholder="Search for channels"
                  value={searchQuery}
                  onChange={(e) => serachChannels(e)}
                  // onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </div>
          <div
            ref={dropdownRef}
            className="bg-[#F8F8F8] h-[100vh] pb-[200px] md:pb-[195px] overflow-y-scroll scrollbar dark:bg-[#222529] mx-auto flex flex-col"
          >
            {/* ORGANIZE YOUR TEAM CONVERSATION */}
            {organize && isOwner && (
              <div className="lg:p-14 py-10 bg-[#E3F8FF] border-b dark:bg-[rgb(0,26,45)]">
                <div className="relative mx-auto px-3 max-w-[968px] w-full">
                  <div className="md:max-w-[494px]">
                    <div className="flex items-center gap-2 justify-between w-full">
                      <h2 className="text-xl md:text-[22px] leading-[133%] font-bold text-dark-900 dark:text-[#d1d2d3]">
                        Organize your team’s conversations
                      </h2>
                      <X
                        className="cursor-pointer cross-hover-effect md:hidden top-0 right-3"
                        onClick={handleOrganize}
                      />
                    </div>
                    <p className="text-[#1d1c1db3] dark:text-[#e8e8e8b3] text-[15px] mt-2 font-normal">
                      Channels are spaces for gathering all the right people,
                      messages, files and tools. Organize them by any project,
                      group, initiative or topic of your choosing.
                    </p>
                    <div className="relative">
                      <button
                        className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 mt-4"
                        onClick={handleCreateChannel}
                      >
                        Create a channel
                      </button>
                      {channelName && (
                        <BrowseCreateChannel
                          channelName={channelName}
                          setChannelName={setChannelName}
                        />
                      )}
                    </div>
                  </div>
                  <X
                    className="cursor-pointer cross-hover-effect absolute max-md:hidden top-0 right-3"
                    onClick={handleOrganize}
                  />
                </div>
              </div>
            )}
            {/* DROPDOWN AND CHANNELS */}
            <div className="w-full px-3 mt-4 mx-auto max-w-[968px]">
              <div className="flex gap-1.5 sm:gap-2.5 mb-4 justify-between">
                <div className="flex items-center gap-1.5 sm:gap-2.5 w-fit justify-self-start">
                  {/* <Dropdown
                    label="Channel"
                    options={channelFilters}
                    current={channelFilter}
                    setCurrent={setChannelFilter}
                    id="channel"
                  /> */}
                  <Dropdown
                    label="Type"
                    options={typeFilters}
                    current={typeFilter}
                    setCurrent={setTypeFilter}
                    id="type"
                  />
                </div>
                <Dropdown
                  label="Sort"
                  options={sortOptions}
                  current={sortOrder}
                  setCurrent={setSortOrder}
                  id="sort"
                />
              </div>

              {/* CHANNEL LIST */}
              <div className="bg-white dark:bg-[#1A1D21] border rounded-lg">
                {searchedChannels &&
                  searchedChannels.length > 0 &&
                  searchedChannels.map((obj, index) => (
                    <div
                      key={index}
                      className={`${
                        index === searchedChannels.length - 1 &&
                        "!border-b-transparent"
                      } border-b cursor-pointer group py-3 sm:py-4 px-3 md:px-4 flex items-center justify-between`}
                    >
                      <div>
                        <div className="flex items-center gap-2 dark:text-[#D1D2D3] text-dark-900 text-sm sm:text-[15px] leading-[142%] font-semibold">
                          {typeIcons[obj.type] || (
                            <Lock
                              size={16}
                              className="text-dark-900 dark:text-white"
                            />
                          )}
                          <span>{obj.name}</span>{" "}
                          {!obj?.isArchived && (
                            <span
                              onClick={() => onClickOpeninHome(obj)}
                              className="text-[#1d1c1db3] dark:text-gray-400 font-medium text-[13px] opacity-0 group-hover:opacity-100 duration-300"
                            >
                              View channel
                            </span>
                          )}
                        </div>
                        <div className="text-[13px] md:mt-1 font-bold flex items-center gap-1 text-[#007a5a]">
                          <Check className="text-[13px] text-[#007a5a] size-3" />
                          Joined{" "}
                          <span className="text-[#1d1c1db3] dark:text-gray-400 font-medium">
                            • {obj.memberCount} members
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {!obj?.isArchived && (
                          <button
                            onClick={() => onClickOpeninHome(obj)}
                            className="border cursor-pointer hover:bg-[#F8F8F8] font-bold px-2 sm:px-3 py-1 text-dark-900 text-xs md:text-sm rounded-md group-hover:opacity-100 dark:text-white dark:hover:bg-dark-700 opacity-0 duration-300"
                          >
                            open in home
                          </button>
                        )}

                        {!isOwner && (
                          <button className="border cursor-pointer hover:bg-[#F8F8F8] dark:text-white dark:hover:bg-dark-700 w-[70px] font-bold px-1 py-1 text-dark-900 max-md:hidden text-sm rounded-md group/join-btn group-hover:opacity-100 opacity-0 duration-300">
                            <span className="group-hover/join-btn:hidden inline-block">
                              joined
                            </span>
                            <span
                              className="group-hover/join-btn:inline-block hidden"
                              onClick={() => handleLeaveChannel(obj)}
                            >
                              leave
                            </span>
                          </button>
                        )}
                        {isOwner && (
                          <button
                            disabled={isArchiveLoading}
                            onClick={() => archieveHandler(obj)}
                            className={`border cursor-pointer hover:bg-[#F8F8F8] font-bold px-2 sm:px-3 py-1 text-dark-900 text-xs md:text-sm rounded-md group-hover:opacity-100 dark:text-white dark:hover:bg-dark-700 ${
                              isArchiveLoading
                                ? "cursor-not-allowed opacity-50"
                                : "opacity-0"
                            } duration-300`}
                          >
                            {isArchiveLoading && isArch === obj?._id ? (
                              <div className="flex items-center gap-1">
                                <span className="loader inline-block w-3 h-3 border-2 border-t-2 border-t-transparent border-dark-900 rounded-full animate-spin"></span>
                                Loading...
                              </div>
                            ) : obj?.isArchived ? (
                              "Unarchive"
                            ) : (
                              "Archive"
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
            {leaveChannel && (
              <DeleteChannel
                setleaveChannel={setleaveChannel}
                channelData={channelData}
                isNaviagte={false}
                // setEditSetting={setEditSetting}
                // setChannelDelete={setChannelDelete}
              />
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default BrowseChannels;
