import { Cross, X, ChevronDown } from "lucide-react";
import React, { useEffect, useState, useRef } from "react";
import { FaLink } from "react-icons/fa";
import { LuSend } from "react-icons/lu";
import { MdDone } from "react-icons/md";
import { IoIosHelpCircleOutline } from "react-icons/io";
import { useDispatch, useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { sendInvite } from "../../store/workspace/actions";
import { sendInvited } from "../../store/workspace/sendInviteSlice";
import SpinLoader from "../common/Loader/SpinLoader";
import { motion, AnimatePresence } from "framer-motion";
import { showNotification } from "../../service/Notification/notificationToast";

const InvitePeoples = ({ invitePeople, setInvitePeople }) => {
  const [input, setInput] = useState("");
  const [emails, setEmails] = useState([]);
  const [editingEmail, setEditingEmail] = useState(null);
  const [isSent, setIsSent] = useState(false);
  const [inviteRole, setInviteRole] = useState("member"); // "member" or "guest"
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const { workspaceInfo } = useSelector(selectedWorkspace);
  const dispatch = useDispatch();
  const { loading, success, copyloading } = useSelector(sendInvited);

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

  const handleInvite = (e) => {
    e.preventDefault();
    const email = input.trim().replace(/,$/, "");
    if (isValidEmail(email) && !emails.includes(email)) {
      setEmails([...emails, email]);
      setInput("");
    }
  };

  const removeEmail = (index) => {
    setEmails(emails.filter((_, i) => i !== index));
  };

  const startEditing = (email) => {
    setInput(email);
    setEditingEmail(email);
  };

  const onNext = () => {
    if (emails.length > 0 && workspaceInfo) {
      const workspaceId = workspaceInfo?._id;
      const data = {
        email: emails,
        role: inviteRole, // Include the selected role
      };
      dispatch(sendInvite(workspaceId, data));
    } else {
      showNotification.error("Please enter emails");
    }
  };

  const onCopyLink = () => {
    const workspaceId = workspaceInfo?._id;
    const data = {
      generateLink: true,
      role: inviteRole, // Include role for the invite link
    };
    dispatch(sendInvite(workspaceId, data, true));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (success) {
      setInvitePeople(false);
    }
  }, [success]);

  const modalVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  // Role options with descriptions
  const roleOptions = [
    {
      id: "member",
      label: "Member",
      description: "Full access to channels, files and workspace settings",
    },
    {
      id: "guest",
      label: "Guest",
      description: "Limited to select channels, files and directory",
    },
  ];

  return (
    <AnimatePresence>
      <div
        className={`fixed top-0 left-0 h-screen w-full z-50 flex items-center justify-center transition-opacity duration-300`}
      >
        {/* OVERLAY */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className={`fixed top-0 left-0 w-full bg-[#0f0f0fac] h-full`}
          onClick={() => setInvitePeople(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
          className={`${
            isSent && "!max-w-[520px]"
          } m-6 overflow-x-hidden relative max-md:h-[365px] z-[52] p-5 bg-white max-w-[440px] dark:bg-[#1A1D21] rounded-xl w-full shadow-[rgba(0,0,0,0.24)_0px_24px_48px_-8px,rgba(0,0,0,0.12)_0px_4px_12px_-1px,rgba(84,72,49,0.08)_0px_0px_0px_1px]
`}
        >
          {isSent ? (
            <div className="flex flex-col items-center justify-center relative text-center space-y-2">
              <div className="absolute right-0 cursor-pointer top-0">
                <X onClick={() => setInvitePeople(false)} />
              </div>
              <div className="w-14 h-14 bg-[#D9EBE6] rounded-full flex items-center justify-center text-3xl">
                <MdDone className="text-[#007A5A] dark:text-black" />
              </div>
              <h2 className="text-[22px] leading-[150%] text-center font-bold text-dark-900 dark:text-white">
                Sent
              </h2>
              <div className="flex justify-between w-full max-md:flex-col max-md:justify-center max-md:gap-3">
                <div className="flex items-center max-md:w-full gap-2.5">
                  <div className="bg-[#EFEFEF]  size-8 rounded-sm flex items-center justify-center">
                    <LuSend className="dark:text-dark-900" />
                  </div>
                  <div>
                    <div className="text-start dark:text-white text-dark-900 text-sm font-semibold">
                      {emails[0]}
                    </div>
                    <div className="text-start text-xs text-gray-500 dark:text-white">
                      Expires in 10 days
                    </div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 dark:text-white flex items-center gap-1">
                  Invited as a {inviteRole}
                  <IoIosHelpCircleOutline />
                </div>
              </div>
              <div className="flex max-md:justify-center max-md:gap-3 gap-4 mt-4 sm:mt-6 md:mt-8 lg:mt-12 justify-end w-full">
                <button
                  onClick={() => {
                    setIsSent(false);
                    setEmails([]);
                  }}
                  className="border dark:hover:bg-dark-900 px-4 cursor-pointer hover:bg-[#EFEFEF] duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-sm"
                >
                  Invite More People
                </button>
                <button
                  onClick={() => setInvitePeople(false)}
                  className="bg-[#007A5A] dark:bg-[#611f69] dark:hover:bg-dark-900 dark:hover:text-white dark:hover:!border-white hover:bg-transparent hover:border border cursor-pointer hover:!border-[#007A5A] duration-300 hover:text-black text-white px-6 py-2 rounded-lg font-bold text-sm"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <div className="max-md:flex  max-md:flex-col max-md:justify-between max-md:h-full">
              <div>
                <div className="flex mb-3 md:mb-5 justify-between items-center w-full">
                  <h2 className="md:text-[17px] font-ui-sans text-[#32302c] dark:text-white leading-[150%] font-bold">
                    Invite people to {workspaceInfo?.name}
                  </h2>
                  <div className="size-[22px] cursor-pointer hover:shadow-md duration-300 bg-[#37352f0f] rounded-full flex justify-center items-center">
                    <X
                      className="size-3 text-[#8C8B8A] stroke-3"
                      onClick={() => setInvitePeople(false)}
                    />
                  </div>
                </div>
                <label
                  className="text-[#73726e] font-ui-sans dark:text-white text-xs leading-[150%] font-bold"
                  htmlFor="email"
                >
                  Send to
                </label>
                <div className="w-full">
                  <div className="border bg-[#F7F7F5] dark:bg-transparent rounded-xl mt-2 p-2 focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out flex flex-wrap gap-2 min-h-[87px]">
                    {emails.map((email, index) => (
                      <div
                        key={index}
                        className="flex bg-[#1264a3]/10 font-ui-sans items-center gap-1 dark:bg-[#191B1E] text-xs px-1 py-[2px] text-dark-900 dark:text-white font-semibold h-fit rounded-sm cursor-pointer"
                        onClick={() => startEditing(email)} // Start editing on click
                      >
                        {email}
                        <button
                          onClick={() => removeEmail(index)}
                          className="text-dark-900 dark:text-white leading-[50%] text-xl hover:text-red-500"
                        >
                          <X className="stroke-3" size={12} />
                        </button>
                      </div>
                    ))}
                    <input
                      className="flex-1 border-none outline-none relative top-[3px] text-xs min-w-[150px] h-fit dark:bg-transparent font-ui-sans dark:text-white"
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          handleInvite(e);
                        }
                      }}
                      placeholder="Ex. ellis@justgetleads.com"
                    />
                  </div>
                  <p className="mt-2 pl-1 font-ui-sans text-xs leading-[100%] text-[#1d1c1db3] dark:text-[#ADAEAF]">
                    Press enter to add email
                  </p>
                </div>
                {/* <div className="flex items-center gap-4 justify-between my-5">
                <hr className="flex-grow border border-t" />
                <span className="text-sm text-dark-900 dark:text-white font-semibold">
                  OR
                </span>
                <hr className="flex-grow border border-t" />
              </div> */}
                {/* <button className="w-full dark:hover:bg-dark-700 duration-300 cursor-pointer flex items-center justify-center gap-2 border rounded-lg px-3 h-9 hover:bg-gray-100 mb-4">
                <img
                  src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                  alt="Google icon"
                  className="w-5 h-5"
                />
                <span className="text-dark-900 dark:text-white text-[13px] sm:text-[15px] leading-[142%] font-semibold">
                  Continue with Google Workspace
                </span>
              </button> */}
                {/* Invite as dropdown */}
                <div className="mt-4">
                  <label
                    className="text-[#73726e] font-ui-sans dark:text-white text-xs leading-[150%] font-bold"
                    htmlFor="role"
                  >
                    Invite as
                  </label>
                  <div className="relative mt-2" ref={dropdownRef}>
                    <div
                      className="border rounded-lg px-3 py-2 flex justify-between items-center cursor-pointer bg-[#F7F7F5] dark:bg-transparent"
                      onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    >
                      <span className="text-[#73726E] text-sm dark:text-white capitalize">
                        {inviteRole === "member" ? "Member" : "Guest"}
                      </span>
                      <ChevronDown
                        className="text-[#73726E] dark:text-white"
                        size={16}
                      />
                    </div>

                    {isDropdownOpen && (
                      <div className="absolute z-10 mt-1 w-full bg-white dark:bg-[#222529] border dark:border-gray-700 rounded-lg shadow-lg overflow-hidden">
                        {roleOptions.map((option) => (
                          <div
                            key={option.id}
                            className={`px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-[#2A282E] ${
                              inviteRole === option.id
                                ? "bg-blue-50 dark:bg-[#4A154B] dark:bg-opacity-40"
                                : ""
                            }`}
                            onClick={() => {
                              setInviteRole(option.id);
                              setIsDropdownOpen(false);
                            }}
                          >
                            <div className="flex items-center">
                              <div className="flex gap-3">
                                <p className="text-dark-900 dark:text-white text-sm font-medium">
                                  {option.label}
                                </p>
                                <p className="text-gray-500 dark:text-gray-400 text-[10px] mt-1">
                                  {option.description}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex justify-between items-center mt-6">
                <button
                  onClick={onCopyLink}
                  className="border px-4 cursor-pointer dark:hover:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:hover:text-white text-sm dark:bg-white dark:text-dark-900 flex justify-center items-center gap-2"
                >
                  {copyloading ? (
                    <SpinLoader />
                  ) : (
                    <>
                      <FaLink /> Copy Invite Link
                    </>
                  )}
                </button>
                <button
                  onClick={onNext}
                  className="border px-4 cursor-pointer dark:bg-[#1280C4] hover:bg-transparent bg-dark-900 text-white duration-300 py-2 rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 flex justify-center"
                >
                  {loading ? <SpinLoader /> : "Next"}
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default InvitePeoples;
