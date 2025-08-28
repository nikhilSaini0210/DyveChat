import React, { useEffect, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import WorkSpaceProfileImg from "../../assets/images/png/work-space-profile.png";
import { GoogleIcon } from "../common/Icons";
import { FaLink } from "react-icons/fa";
import { createdWorkspace } from "../../store/workspace/createdSlice";
import { useDispatch, useSelector } from "react-redux";
import { navigateTo } from "../../utilis/navigationRef";
import { sendInvite } from "../../store/workspace/actions";
import { clearProfile } from "../../store/workspaceProfile/slice";
import { clearChannels } from "../../store/channels/mychannelsSlice";
import { clearDms } from "../../store/messages/dmsSlice";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { X } from "lucide-react";

const WorkSpaceVerifyEmail = () => {
  const [input, setInput] = useState("");
  const [emails, setEmails] = useState([]);
  const [editingEmail, setEditingEmail] = useState(null);
  const dispatch = useDispatch();
  const { workspaceInfo } = useSelector(createdWorkspace);
  // Track window size for responsive behavior
  const [windowWidth, setWindowWidth] = useState(window.innerWidth);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);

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

  //  const shouldNavigate = !isMobile;
  const onSkipStep = () => {
    const refetchWorkSpace = true;
    dispatch(changeWorkspaceResets());
    navigateTo("/home", { refetchWorkSpace });
    // if (!isMobile) {
    //   navigateTo("/home", { refetchWorkSpace });
    // } else {
    //   navigateTo("/home", {isMobile});
    // }
  };

  const onNext = () => {
    if (emails.length > 0 && workspaceInfo) {
      const workspaceId = workspaceInfo?.workspace?.id;
      const data = { email: emails };
      dispatch(sendInvite(workspaceId, data));
      onSkipStep();
    }
  };

  const onCopyLink = () => {
    const workspaceId = workspaceInfo?.workspace?.id;
    const data = { generateLink: true };
    dispatch(sendInvite(workspaceId, data, true));
  };

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;
      setWindowWidth(width);
      setIsMobile(width < 768); // Consider mobile if width is less than 768px
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div>
      <AppLayout
        isWorkspace={true}
        workspaceName={workspaceInfo?.workspace?.name}
        workspaceLogo={workspaceInfo?.workspace?.logo}
      >
        <div className="p-4 sm:p-6 md:p-8 lg:p-12 w-full max-md:h-[70vh] dark:bg-[#191B1E] h-screen overflow-y-scroll scrollbar  max-md:!pb-8 md:!pb-20">
          <div className="max-w-[636px] w-full">
            <p className="text-xs font-medium dark:text-white text-[#5e5d60]">
              Step 3 of 3
            </p>
            <h2 className="leading-[100%] text-dark-900 dark:text-white font-sans text-3xl lg:text-5xl w-full mt-3">
              Who else is on the justgetleads team?
            </h2>
            <p className="mt-4 text-dark-900 dark:text-white leading-[150%] w-full">
              Adding your name and profile photo helps your teammates recognize
              and connect with you more easily.
            </p>
            <div className="mt-7 flex items-center justify-between mb-2">
              <p className="text-dark-900 dark:text-white text-sm leading-[150%] font-bold max-sm:text-xs">
                Add coworker by email
              </p>
            </div>
            {/* <textarea
              className="max-sm:text-xs w-full rounded-md border mt-3 outline-none placeholder dark:text-white:text-[#5e5d60] px-3 text-sm min-h-[100px] md:min-h-[127px] resize-none p-3"
              placeholder="Ex. ellis@justgetleads.com, maria@justgetleads.com"
              type="text"
            /> */}
            <div className="w-full">
              <div className="border focus-within:ring-3 focus-within:ring-[#1264a34f] focus-within:ring-offset-2 focus-within:ring-offset-[#1264a3] transition-all duration-150 ease-in-out rounded-md p-2 min-h-[100px] md:min-h-[120px]">
                <div className="flex flex-wrap gap-2 w-full">
                  {emails.map((email, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-1 bg-[#8bc6ff29] font-bold text-dark-900 dark:text-white h-fit px-2 py-1 rounded-md text-sm cursor-pointer"
                      onClick={() => startEditing(email)} // Start editing on click
                    >
                      {email}
                      <button
                        onClick={() => removeEmail(index)}
                        className="text-dark-900 hover:text-red-500"
                      >
                        <X className="size-4 dark:text-white" />
                      </button>
                    </div>
                  ))}
                  <input
                    className="flex-1 border-none outline-none text-sm min-w-[150px] h-fit relative top-[3px]"
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Ex. ellis@justgetleads.com"
                  />
                </div>
              </div>
              <button
                onClick={handleInvite}
                className="flex items-center gap-3"
              >
                {isValidEmail(input.trim()) && (
                  <p className="h-7 text-start !w-[212px] cursor-pointer flex items-center gap-1 justify-start px-3 mt-2 bg-dark-700 rounded-md text-white text-xs font-bold">
                    Invite{" "}
                    <span className="max-w-[200px] w-full overflow-hidden text-nowrap text-ellipsis">
                      {input}
                    </span>
                  </p>
                )}
              </button>
            </div>
            <p className="text-dark-900 dark:text-white text-sm leading-[150%] mt-3">
              Keep in mind that invitations expire in 10 days. You can always
              extend that deadline.
            </p>
            <div className="mt-7 flex items-center gap-2 sm:gap-4">
              <button
                onClick={onNext}
                className="border px-4 cursor-pointer dark:bg-[#1280C4] hover:bg-transparent bg-dark-900 text-white duration-300 py-[7px] rounded-lg font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 w-[122px]"
              >
                Next
              </button>
              <button
                onClick={onCopyLink}
                className="max-w-[130px] dark:bg-transparent dark:border sm:max-w-[156px] h-9 border border-[#5e5d6073] rounded-lg text-xs sm:text-sm text-dark-900 dark:text-white font-medium bg-white flex items-center justify-center gap-1 w-full cursor-pointer"
              >
                <FaLink /> Copy Invite Link
              </button>
              <p
                className="text-xs text-dark-900 dark:text-[#FFF] cursor-pointer"
                onClick={onSkipStep}
              >
                skip this step
              </p>
            </div>
          </div>
        </div>
      </AppLayout>
    </div>
  );
};

export default WorkSpaceVerifyEmail;
