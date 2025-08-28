import React, { useEffect, useRef, useState } from "react";
import AppLayout from "../../components/layout/AppLayout";
import { navigateTo } from "../../utilis/navigationRef";
import { showNotification } from "../../service/Notification/notificationToast";

const CreateWorkspace = () => {
  const [companyName, setCompanyName] = useState("");
  const nameInputRef = useRef(null);

  const onNext = () => {
    if (companyName.trim() === "") {
      showNotification.error("Please enter your company name or team name");
      return;
    }
    navigateTo("/workspace-your-name", { companyName });
  };

  useEffect(() => {
    nameInputRef.current?.focus();
  }, []);

  return (
    <div>
      <AppLayout isWorkspace={true} workspaceName={companyName}>
        <div className="p-5 sm:p-6 md:p-8 lg:p-12 dark:bg-[#191B1E] w-full max-md:h-[392px] max-md:overflow-y-scroll scrollbar max-md:pb-10">
          <div className="max-w-[636px] w-full">
            <p className="text-xs font-medium text-[#5e5d60] dark:text-white">
              Step 1 of 3
            </p>
            <h2 className="leading-[100%] text-dark-900 dark:text-white font-sans text-3xl lg:text-5xl w-full mt-3">
              What’s the name of your company or team?
            </h2>
            <p className="mt-4 text-dark-900 dark:text-white leading-[150%] w-full">
              This will be the name of your DYVE workspace — choose something
              that your team will recognize.
            </p>
            <input
              className="h-9 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out w-full rounded-md border mt-7 outline-none placeholder:text-[#5e5d60] dark:placeholder:text-white px-3 text-sm"
              placeholder="Ex: Acme Marketing or Acme Co"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              ref={nameInputRef}
            />
            {/* <label className="inline-flex items-start space-x-2 mt-7 cursor-pointer">
              <input
                type="checkbox"
                className="form-checkbox mt-1 h-4 w-4 text-blue-600"
                checked={isChecked}
                onChange={() => setIsChecked(!isChecked)}
              />
              <div className="text-dark-900 dark:text-white text-sm leading-[150%]">
                Let anyone with an <span className="font-bold">{userInfo?.email?.substring(userInfo?.email?.indexOf("@"))}</span> email join this workspace.
              </div>
            </label> */}
            <button
              disabled={companyName.trim() === ""}
              className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 text-white duration-300 py-2 rounded-lg font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:bg-[#1280C4] dark:hover:text-dark-900 w-[122px] mt-4 lg:mt-7"
              onClick={onNext}
            >
              Next
            </button>
          </div>
        </div>
      </AppLayout>
    </div>
  );
};

export default CreateWorkspace;
