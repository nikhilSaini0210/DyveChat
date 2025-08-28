// EditWorkspaceModal.jsx
import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Plus,
  RefreshCw,
  Trash2,
  Upload,
  UserX,
  Edit3,
  Crown,
  User,
  Shield,
} from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  currentStatusChoices,
  startDeleteStatus,
  startResetStatus,
} from "../../store/statusupdate/slice";
import {
  addStatusChoices,
  removecStatusChoice,
  resetDefaultStatusChoices,
} from "../../store/statusupdate/actions";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import SpinLoader from "./Loader/SpinLoader";
import StatusSkeleton from "./Skeletons/StatusSkeleton";
import {
  fetchAllMembersInWorkspace,
  removeMemberFromWorkspace,
  updateWorkspace,
} from "../../store/workspace/actions";
import {
  clearUpdateState,
  updatedWorkspace,
} from "../../store/workspace/updateSlice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import {
  startRemoveWorkspaceMember,
  startWorkspaceMemberRemoved,
  wsMembers,
} from "../../store/workspace/workspaceMembersSlice";
import { formatedeDateForJoined } from "../../utilis/dateFormatted";
import { updateWorkspaceProfileRole } from "../../store/workspaceProfile/actions";
import { user } from "../../store/auth/slice";

const EditWorkspaceModal = ({
  isOpen,
  onClose,
  logo,
  initialTab = "Workspace Icon",
}) => {
  const [activeTab, setActiveTab] = useState(initialTab);
  const [showEmojiPicker, setShowEmojiPicker] = useState(null);
  const [inviteOption, setInviteOption] = useState("email"); // 'public' or 'email'
  const [editingMemberId, setEditingMemberId] = useState(null);
  const [removingMemberId, setRemovingMemberId] = useState(null);
  const fileInputRef = useRef(null);
  const {
    currentStatusInfo,
    addLoading,
    delLoading,
    resetLoading,
    startLoading,
  } = useSelector(currentStatusChoices);
  const dispatch = useDispatch();
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { loading, success } = useSelector(updatedWorkspace);

  const [statuses, setStatuses] = useState([]);
  const [fileName, setFileName] = useState(null);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  const { workspaceMembers, removeLoading } = useSelector(wsMembers);
  // Mock members data - replace with actual data from your store
  const [members, setMembers] = useState([]);
  // const hasMemberFetched = useRef(false);
  const { userInfo } = useSelector(user);

  const isOwnerAdmin =
    workspaceProfileInfo?.role === "owner" ||
    workspaceProfileInfo?.role === "admin";

  useEffect(() => {
    if (isOpen && initialTab) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.98 },
    visible: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
  };

  const statusesDefaults = () => {
    const convertedStatuses =
      currentStatusInfo &&
      currentStatusInfo.length > 0 &&
      currentStatusInfo.map((status) => {
        const [emoji, ...textParts] = status.split(" ");
        const text = textParts.join(" ");
        return {
          emoji,
          text,
          clearAfter: "Don't clear",
        };
      });

    setStatuses(convertedStatuses);
  };

  // Emoji options for demo purposes (in a real app, you'd use a full emoji picker)
  const emojiOptions = [
    "😊",
    "👍",
    "🎉",
    "💼",
    "💻",
    "📱",
    "🏃",
    "🍕",
    "☕",
    "🔍",
    "📅",
    "🚌",
    "😷",
    "🌴",
    "🏠",
    "🏢",
    "🏆",
  ];

  const roleOptions = [
    { value: "Select", label: "Select" },
    { value: "Member", label: "Member", icon: User },
    { value: "Guest", label: "Guest", icon: Shield },
    { value: "Admin", label: "Admin", icon: Crown },
  ];

  const getRoleIcon = (role) => {
    const roleConfig = roleOptions.find((r) => r.value === role);
    const IconComponent = roleConfig?.icon || User;
    return <IconComponent size={16} />;
  };

  const getRoleColor = (role) => {
    switch (role) {
      case "Guest":
        return "text-red-600 dark:text-red-400";
      case "Admin":
        return "text-blue-600 dark:text-blue-400";
      case "Member":
        return "text-blue-600 dark:text-blue-400";
      default:
        return "text-gray-600 dark:text-gray-400";
    }
  };

  const handleResetToDefault = () => {
    dispatch(startResetStatus());
    dispatch(resetDefaultStatusChoices(workspaceInfo?._id));
  };

  const handleAddStatus = () => {
    setStatuses([
      ...statuses,
      { emoji: "👋", text: "New Status", clearAfter: "Today" },
    ]);
  };

  const handleRemoveStatus = (s, i) => {
    if (workspaceInfo) {
      const statusSent = `${s.emoji} ${s.text}`;
      dispatch(startDeleteStatus(i));
      const addStatuses = {
        statusChoice: statusSent,
        workspaceId: workspaceInfo?._id,
      };
      dispatch(removecStatusChoice(addStatuses, workspaceInfo?._id));
    }
  };

  const handleStatusTextChange = (index, value) => {
    const newStatuses = [...statuses];
    newStatuses[index].text = value;
    setStatuses(newStatuses);
  };

  const handleClearAfterChange = (index, value) => {
    const newStatuses = [...statuses];
    newStatuses[index].clearAfter = value;
    setStatuses(newStatuses);
  };

  const handleEmojiChange = (index, emoji) => {
    const newStatuses = [...statuses];
    newStatuses[index].emoji = emoji;
    setStatuses(newStatuses);
    setShowEmojiPicker(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  // Member management functions
  const handleRoleChange = async (mem, newRole) => {
    const data = {
      workspaceId: mem?.workspaceId ?? null,
      userId: mem?.userId ?? null,
      newRole: newRole?.toLowerCase() ?? "",
    };
    dispatch(updateWorkspaceProfileRole(data));
    setEditingMemberId(null);
  };

  const handleRemoveMember = (mem) => {
    dispatch(startWorkspaceMemberRemoved());
    setRemovingMemberId(mem?._id);
    dispatch(startRemoveWorkspaceMember());
    dispatch(
      removeMemberFromWorkspace({
        workspaceId: mem?.workspaceId,
        userId: mem?.userId,
      })
    );

    // Simulate API call delay
    // setTimeout(() => {
    //   setMembers((prevMembers) =>
    //     prevMembers.filter((member) => member.id !== mem?._id)
    //   );
    // setRemovingMemberId(null);

    // TODO: Dispatch action to remove member from backend
    // dispatch(removeMemberFromWorkspace({ memberId, workspaceId: workspaceInfo?._id }));
    // }, 1000);
  };

  const onSaveStatus = () => {
    if (currentStatusInfo) {
      const newStatusStrings = statuses.map(
        (status) => `${status.emoji} ${status.text}`
      );

      const newStatuses = newStatusStrings.filter(
        (updatedItem) =>
          !currentStatusInfo.some(
            (originalItem) => originalItem === updatedItem
          )
      );

      if (workspaceInfo) {
        const addStatuses = {
          statusChoice: newStatuses,
          workspaceId: workspaceInfo?._id,
        };
        dispatch(addStatusChoices(addStatuses, workspaceInfo?._id));
      }
    }
  };

  const handlePublicInvites = async () => {
    if (inviteOption && workspaceInfo) {
      const data = {
        allowPublicInvites: inviteOption === "email" ? false : true,
      };
      const slug = workspaceInfo?.slug;
      const updatedData = {
        slug: slug,
        data: data,
      };
      dispatch(updateWorkspace(updatedData));
    }
  };

  useEffect(() => {
    if (success) {
      dispatch(clearUpdateState());
    }
  }, [dispatch, success]);

  useEffect(() => {
    if (currentStatusInfo) {
      statusesDefaults();
    }
  }, [currentStatusInfo]);


  useEffect(() => {
    if (workspaceMembers && workspaceMembers?.members?.length > 0) {
      setMembers(workspaceMembers?.members);
    }
  }, [workspaceMembers]);

  useEffect(() => {
    if (!removeLoading) {
      setRemovingMemberId(null);
    }
  }, [removeLoading]);

  if (!isOpen) return null;

  // Default logo if none provided
  const displayLogo =
    logo || "https://placehold.co/132x132/orangered/000000/png?text=JGL";

  return (
    <div className="fixed w-full h-screen inset-0 flex items-center justify-center z-30 p-4 md:p-6">
      <div
        className="absolute bg-black opacity-60 z-40 w-full h-full"
        onClick={onClose}
      ></div>
      <AnimatePresence>
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.2, ease: "easeOut" }}
          className="bg-white relative z-40 dark:bg-[#1a1d21] rounded-md w-full max-w-4xl max-h-[500px] md:max-h-[583px] scrollbar overflow-hidden overflow-y-auto"
        >
          {/* Header with tabs */}
          <div className="max-lg:overflow-x-scroll sticky top-0 z-20 bg-white dark:bg-[#1a1d21]">
            <div className="border-b dark:border-gray-700 flex items-center">
              <div className="flex max-md:gap-3 max-md:items-center max-md:pt-4 max-md:px-4">
                {["Workspace Icon", "Statuses", "Members"].map((tab) => (
                  <button
                    key={tab}
                    className={`text-nowrap max-md:pb-4 md:py-3 cursor-pointer md:px-6 text-sm ${
                      activeTab === tab
                        ? "text-blue-600 dark:text-[#2b98c8] border-b-2 border-blue-600 dark:border-[#2b98c8]"
                        : "text-dark-900 dark:text-gray-300"
                    }`}
                    onClick={() => setActiveTab(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <button
                className="ml-auto mr-4 cursor-pointer text-dark-900 hover:text-dark-900 dark:text-gray-400 dark:hover:text-gray-200"
                onClick={onClose}
              >
                <X size={20} />
              </button>
            </div>
          </div>

          {/* Content area */}
          <div className="p-4 lg:p-6">
            {/* Workspace Icon Tab */}
            {activeTab === "Workspace Icon" && (
              <div>
                <div className="flex items-center mb-3 md:mb-6 lg:mb-8">
                  <div className="bg-black size-16 sm:w-20 sm:h-20 md:mr-4 mr-3 lg:mr-6 rounded overflow-hidden flex-shrink-0">
                    <img
                      src={displayLogo}
                      alt="Workspace Icon"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h2 className="text-lg capitalize font-bold text-gray-900 leading-[100%] dark:text-white mb-1">
                      justgetleads
                    </h2>
                  </div>
                </div>

                <div className="flex max-lg:flex-col">
                  <div className="lg:w-1/2 lg:pr-8">
                    <h3 className="text-base lg:text-lg font-bold text-gray-900 dark:text-white sm:mb-2">
                      Workspace Icon Guidelines
                    </h3>
                    <p className="text-dark-900 dark:text-gray-300 mb-2 text-xs sm:text-sm">
                      Your workspace icon is a way for you to visually identify
                      the <strong>justgetleads</strong> workspace. It is used in
                      the desktop and mobile apps, and on your workspace admin
                      site. It's most helpful when you're on multiple Slack
                      workspaces.
                    </p>
                    <div className="mb-4">
                      <h4 className="text-gray-800 dark:text-gray-200 text-sm md:text-base mb-2">
                        Some tips on choosing a good icon:
                      </h4>
                      <ul className="list-disc pl-4 md:pl-8 text-dark-900 text-xs sm:text-sm dark:text-gray-300 space-x-1.5 sm:space-y-2">
                        <li>Use a solid background color.</li>
                        <li>Use a graphical logo or image rather than text.</li>
                        <li>Leave some space around your icon.</li>
                        <li>Upload an image that is 132px square or larger.</li>
                      </ul>
                    </div>
                  </div>

                  <div className="lg:w-1/2">
                    {/* Workspace Invitation Settings */}
                    <div className="dark:border-gray-700">
                      <h3 className="sm:text-base text-sm md:text-lg font-bold text-gray-900 dark:text-white mb-2 sm:mb-4">
                        Workspace Invitation Settings
                      </h3>
                      <div className="space-y-4">
                        <div className="flex items-start">
                          <div className="flex items-center h-5">
                            <input
                              id="public-invites"
                              type="radio"
                              name="invite-option"
                              checked={inviteOption === "public"}
                              onChange={() => setInviteOption("public")}
                              className="focus:ring-blue-500 dark:focus:ring-[#2b98c8] h-4 w-4 text-blue-600 dark:text-[#2b98c8] border-gray-300 dark:border-gray-600"
                            />
                          </div>
                          <div className="ml-3 text-sm">
                            <label
                              htmlFor="public-invites"
                              className="font-medium max-sm:text-sm text-dark-900 dark:text-gray-300"
                            >
                              Allow public invites to workspace
                            </label>
                            <p className="text-dark-900 max-sm:text-xs dark:text-gray-400">
                              Anyone with the invite link can join this
                              workspace.
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start">
                          <div className="flex items-center h-5">
                            <input
                              id="email-invites"
                              type="radio"
                              name="invite-option"
                              checked={inviteOption === "email"}
                              onChange={() => setInviteOption("email")}
                              className="focus:ring-blue-500 dark:focus:ring-[#2b98c8] h-4 w-4 text-blue-600 dark:text-[#2b98c8] border-gray-300 dark:border-gray-600"
                            />
                          </div>
                          <div className="ml-3 text-sm">
                            <label
                              htmlFor="email-invites"
                              className="font-medium max-sm:text-sm text-dark-900 dark:text-gray-300"
                            >
                              Allow only email invites to workspace
                            </label>
                            <p className="text-dark-900 max-sm:text-xs dark:text-gray-400">
                              Only people with specific email invitations can
                              join.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Save button */}
                <div className="mt-6 flex justify-end border-t dark:border-gray-700 pt-6">
                  <button
                    onClick={handlePublicInvites}
                    className="border font-bold text-dark-900 dark:text-white cursor-pointer dark:hover:bg-dark-700 py-2 px-4 rounded-md"
                  >
                    {loading ? <SpinLoader /> : "Save Changes"}
                  </button>
                </div>
              </div>
            )}

            {/* Status Tab */}
            {activeTab === "Statuses" && (
              <div>
                <div className="flex justify-between max-sm:gap-3 sm:items-center mb-4 max-sm:flex-col">
                  <h2 className="md:text-xl text-lg lg:text-2xl font-bold text-gray-900 dark:text-white">
                    Suggested statuses
                  </h2>
                  <div className="flex gap-2">
                    <button
                      onClick={handleResetToDefault}
                      className="flex items-center gap-1 text-sm py-1 px-3 bg-gray-100 dark:bg-[#2c2d30] text-dark-900 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-[#3e4045] rounded"
                    >
                      <RefreshCw size={14} />
                      Reset to default
                    </button>
                  </div>
                </div>
                <p className="mb-6 text-dark-900 dark:text-gray-300 text-xs sm:text-sm">
                  Anyone can write their own status, and Slack offers a few
                  suggestions to get you started. If you'd like, you can
                  customize these suggestions for your workspace.
                </p>

                <div className="flex justify-between items-center mb-4">
                  <div className="font-medium text-gray-800 dark:text-gray-200">
                    Status
                  </div>
                  <div className="font-medium text-gray-800 dark:text-gray-200">
                    By default, clear after:
                  </div>
                </div>

                {/* Status items */}
                <div className="space-y-2 max-sm:overflow-x-scroll">
                  {resetLoading || startLoading ? (
                    <StatusSkeleton />
                  ) : (
                    statuses &&
                    statuses.length > 0 &&
                    statuses.map((status, index) => (
                      <div key={index} className="flex items-center">
                        <div className="border dark:border-gray-600 rounded-md px-2 flex items-center flex-1 mr-4 bg-white dark:bg-[#222529] text-gray-800 dark:text-gray-200">
                          <div className="relative">
                            <button
                              onClick={() =>
                                setShowEmojiPicker(
                                  showEmojiPicker === index ? null : index
                                )
                              }
                              className="mr-2 hover:bg-gray-100 dark:hover:bg-[#383a3e] rounded p-1"
                            >
                              <span className="text-xl">{status.emoji}</span>
                            </button>

                            {/* Simple Emoji Picker */}
                            {showEmojiPicker === index && (
                              <div className="absolute top-8 left-0 z-10 bg-white dark:bg-[#222529] shadow-lg border dark:border-gray-600 rounded-md p-2 w-[280px]">
                                <div className="grid grid-cols-8 gap-1">
                                  {emojiOptions.map((emoji, emojiIndex) => (
                                    <button
                                      key={emojiIndex}
                                      className="hover:bg-gray-100 dark:hover:bg-[#383a3e] p-2 rounded text-xl"
                                      onClick={() =>
                                        handleEmojiChange(index, emoji)
                                      }
                                    >
                                      {emoji}
                                    </button>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>

                          <input
                            type="text"
                            value={status.text}
                            onChange={(e) =>
                              handleStatusTextChange(index, e.target.value)
                            }
                            className="bg-transparent border-none text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-[#2b98c8] rounded px-1 flex-1"
                          />

                          <button
                            onClick={() => handleRemoveStatus(status, index)}
                            className="ml-2 text-gray-400 hover:text-red-500 dark:hover:text-red-400"
                          >
                            {delLoading === index ? (
                              <SpinLoader />
                            ) : (
                              <Trash2 size={16} />
                            )}
                          </button>
                        </div>

                        <div className="relative">
                          <select
                            value={status.clearAfter}
                            onChange={(e) =>
                              handleClearAfterChange(index, e.target.value)
                            }
                            className="appearance-none border dark:border-gray-600 rounded-md py-2 text-sm px-4 pr-8 bg-white dark:bg-[#222529] text-gray-800 dark:text-gray-200"
                          >
                            <option>1 hour</option>
                            <option>30 minutes</option>
                            <option>Today</option>
                            <option>Don't clear</option>
                          </select>
                          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-gray-400">
                            <svg
                              className="fill-current h-4 w-4"
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                            >
                              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Add Status Button */}
                <div className="mt-4">
                  <button
                    onClick={handleAddStatus}
                    className="flex items-center max-md:text-sm text-blue-600 dark:text-[#2b98c8] hover:text-blue-700 dark:hover:text-blue-400 font-medium"
                  >
                    <Plus size={18} className="mr-1" />
                    Add status
                  </button>
                </div>

                {/* Tips section */}
                <div className="mt-4 md:mt-6 lg:mt-8">
                  <h3 className="font-bold text-sm sm:text-base md:text-lg mb-2 text-gray-800 dark:text-gray-200">
                    Tips for statuses:
                  </h3>
                  <ul className="list-disc pl-4 sm:pl-6 text-dark-900 dark:text-gray-300">
                    <li className="mb-1 max-md:text-sm max-sm:text-xs">
                      Keep it short
                    </li>
                    <li className="mb-1 max-md:text-sm max-sm:text-xs">
                      Avoid acronyms
                    </li>
                    <li className="mb-1 max-md:text-sm max-sm:text-xs">
                      Pick the perfect emoji: this is key.
                    </li>
                  </ul>
                </div>

                {/* Save button */}
                <div className="mt-6 flex justify-end">
                  <button
                    onClick={onSaveStatus}
                    className="border font-bold text-dark-900 dark:text-white cursor-pointer dark:hover:bg-dark-700 py-2 px-4 rounded-md"
                  >
                    {addLoading ? <SpinLoader /> : "Save"}
                  </button>
                </div>
              </div>
            )}

            {/* Other tabs would go here */}
            {/* {activeTab !== "Statuses" && activeTab !== "Workspace Icon" && (
              <div className="h-96 flex items-center justify-center text-dark-900 dark:text-gray-400">
                Content for {activeTab} tab
              </div>
            )} */}

            {activeTab === "Members" && (
              <div>
                <div className="flex justify-between max-sm:gap-3 sm:items-center mb-4 max-sm:flex-col">
                  <div>
                    <h2 className="md:text-xl text-lg lg:text-2xl font-bold text-gray-900 dark:text-white">
                      Workspace Members
                    </h2>
                    <p className="text-black dark:text-gray-300 text-xs sm:text-sm mt-1">
                      Manage roles and permissions for workspace members
                    </p>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">
                    {members?.length} member{members?.length !== 1 ? "s" : ""}
                  </div>
                </div>
                {/* Member Statistics */}
                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                  <div className="bg-gray-100 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-blue-800">
                    <div className="flex items-center gap-2">
                      <Crown
                        size={14}
                        className="sm:w-4 sm:h-4 text-black dark:text-blue-400"
                      />
                      <span className="text-xs sm:text-sm font-medium text-gray-800 dark:text-blue-200">
                        Admins
                      </span>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-blue-100 mt-1">
                      {
                        members.filter(
                          (m) => m.role === "admin" || m.role === "owner"
                        ).length
                      }
                    </p>
                  </div>
                  <div className="bg-gray-100 dark:bg-green-900/20 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-green-800">
                    <div className="flex items-center gap-2">
                      <Shield
                        size={14}
                        className="sm:w-4 sm:h-4 text-black dark:text-green-400"
                      />
                      <span className="text-xs sm:text-sm font-medium text-gray-800 dark:text-green-200">
                        Guest
                      </span>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-green-100 mt-1">
                      {members.filter((m) => m.role === "guest").length}
                    </p>
                  </div>
                  <div className="bg-gray-100 dark:bg-gray-800 p-3 sm:p-4 rounded-lg border border-gray-200 dark:border-gray-700 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center gap-2">
                      <User
                        size={14}
                        className="sm:w-4 sm:h-4 text-black dark:text-gray-400"
                      />
                      <span className="text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-200">
                        Members
                      </span>
                    </div>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                      {members.filter((m) => m.role === "member").length}
                    </p>
                  </div>
                </div>
                {/* Members List */}
                <div className="space-y-3 mt-6">
                  {members?.map((member, index) => (
                    <div
                      key={member?._id ?? index}
                      className="flex max-md:flex-col md:items-center md:justify-between p-3 md:p-4 bg-gray-50 dark:bg-[#222529] rounded-lg border border-gray-200 dark:border-gray-600"
                    >
                      <div className="flex items-center space-x-3 md:space-x-4 flex-1 max-md:mb-3">
                        <div className="relative flex-shrink-0">
                          <img
                            src={member?.userDisplay?.avatar}
                            alt={member?.userDisplay?.name}
                            className="w-8 h-8 sm:w-10 sm:h-10 rounded-full"
                          />
                          {member?.role === "owner" && (
                            <div className="absolute -top-1 -right-1 bg-black dark:bg-yellow-500 rounded-full p-0.5 sm:p-1">
                              <Crown
                                size={8}
                                className="sm:w-2.5 sm:h-2.5 text-white"
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 max-sm:flex-wrap">
                            <h3 className="capitalize font-medium text-sm sm:text-base text-gray-900 dark:text-white truncate">
                              {member?.userDisplay?.name}
                            </h3>
                            {member?.role === "owner" && (
                              <span className="text-xs bg-gray-200 dark:bg-yellow-900 text-gray-800 dark:text-yellow-200 px-2 py-0.5 rounded-full flex-shrink-0">
                                Owner
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 truncate">
                            {member?.email}
                          </p>
                          <div className="flex max-sm:flex-col sm:items-center gap-1 sm:gap-4 text-xs text-gray-500 dark:text-gray-400 mt-1">
                            <span>
                              Joined {formatedeDateForJoined(member?.joinedAt)}
                            </span>
                            {/* <span className="hidden sm:inline">•</span>
                <span>Last active: {member.lastActive}</span> */}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center justify-between max-md:pt-2 max-md:border-t max-md:border-gray-200 dark:max-md:border-gray-600 md:gap-3">
                        {/* Role Management */}
                        <div className="relative">
                          {editingMemberId === member?._id ? (
                            <div className="flex items-center gap-2">
                              <select
                                className="text-xs sm:text-sm border border-gray-300 dark:border-gray-600 rounded-md py-1 px-2 bg-white dark:bg-[#2C2D30] text-gray-800 dark:text-gray-200 min-w-0"
                                value={member?.role}
                                onChange={(e) =>
                                  handleRoleChange(member, e.target.value)
                                }
                                disabled={
                                  (workspaceProfileInfo?.role === "owner" &&
                                    member?.role === "owner") ||
                                  (workspaceProfileInfo?.role === "admin" &&
                                    (member?.role === "admin" ||
                                      member?.role === "owner")) ||
                                  (workspaceProfileInfo?.role === "admin" &&
                                    member?.userId === userInfo?._id)
                                }
                              >
                                {roleOptions.map((role) => {
                                  return (
                                    <option key={role.value} value={role.value}>
                                      {role.label}
                                    </option>
                                  );
                                })}
                              </select>
                              <button
                                onClick={() => setEditingMemberId(null)}
                                className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 p-1"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setEditingMemberId(member?._id)}
                              className={`flex items-center gap-1 text-xs sm:text-sm px-2 sm:px-3 py-1 rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 ${
                                // If user is owner, they can edit all except other owners
                                (workspaceProfileInfo?.role === "owner" &&
                                  member?.role === "owner") ||
                                // If user is admin, they can't edit owners or other admins
                                (workspaceProfileInfo?.role === "admin" &&
                                  (member?.role === "admin" ||
                                    member?.role === "owner")) ||
                                // If member is the current logged-in admin
                                (workspaceProfileInfo?.role === "admin" &&
                                  member?.userId === userInfo?._id)
                                  ? "cursor-not-allowed opacity-60"
                                  : "hover:bg-gray-100 dark:hover:bg-[#383A3E] cursor-pointer"
                              }`}
                              disabled={
                                (workspaceProfileInfo?.role === "owner" &&
                                  member?.role === "owner") ||
                                (workspaceProfileInfo?.role === "admin" &&
                                  (member?.role === "admin" ||
                                    member?.role === "owner")) ||
                                (workspaceProfileInfo?.role === "admin" &&
                                  member?.userId === userInfo?._id)
                              }
                            >
                              <span className="hidden sm:inline">
                                {getRoleIcon(member?.role)}
                              </span>
                              <span className="capitalize">{member?.role}</span>
                              {((workspaceProfileInfo?.role === "owner" &&
                                member?.role !== "owner") ||
                                (workspaceProfileInfo?.role === "admin" &&
                                  member?.role !== "admin" &&
                                  member?.role !== "owner")) && (
                                <Edit3
                                  size={10}
                                  className="ml-1 hidden sm:inline"
                                />
                              )}
                            </button>
                          )}
                        </div>
                        {/* Remove Member Button */}
                        {((workspaceProfileInfo?.role === "owner" &&
                          member?.role !== "owner") ||
                          (workspaceProfileInfo?.role === "admin" &&
                            member?.role !== "admin" &&
                            member?.role !== "owner")) && (
                          <button
                            onClick={() => handleRemoveMember(member)}
                            disabled={
                              removeLoading || removingMemberId === member?._id
                            }
                            className="p-1.5 sm:p-2 text-gray-400 hover:text-gray-700 dark:hover:text-red-400 hover:bg-gray-100 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            title="Remove member"
                          >
                            {removeLoading &&
                            removingMemberId === member?._id ? (
                              <SpinLoader />
                            ) : (
                              <UserX size={14} className="sm:w-4 sm:h-4" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Role Permissions Info */}
                <div className="mt-6 p-4 bg-gray-50 dark:bg-[#222529] rounded-lg border border-gray-200 dark:border-gray-600">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                    Role Permissions
                  </h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Crown
                        size={14}
                        className="text-gray-800 dark:text-red-400"
                      />
                      <span className="font-medium text-gray-800 dark:text-red-400">
                        Admin:
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        Full workspace management, can manage all members and
                        settings
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield
                        size={14}
                        className="text-gray-800 dark:text-blue-400"
                      />
                      <span className="font-medium text-gray-800 dark:text-blue-400">
                        Guest:
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        Standard workspace access with basic permissions
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <User
                        size={14}
                        className="text-gray-800 dark:text-gray-400"
                      />
                      <span className="font-medium text-gray-800 dark:text-gray-400">
                        Member:
                      </span>
                      <span className="text-gray-600 dark:text-gray-400">
                        Standard workspace access with basic permissions
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default EditWorkspaceModal;
