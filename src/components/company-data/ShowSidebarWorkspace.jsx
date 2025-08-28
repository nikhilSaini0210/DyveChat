import React from "react";
import WorkspaceLogo from "../../assets/images/png/profile.png";
import { Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { user } from "../../store/auth/slice";
import { clearChannels } from "../../store/channels/mychannelsSlice";
import { clearDms } from "../../store/messages/dmsSlice";
import { getSingleWorkSpace } from "../../store/workspace/actions";
import { navigateTo } from "../../utilis/navigationRef";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { showNotification } from "../../service/Notification/notificationToast";

const ShowSidebarWorkspace = ({ setShowWorkspace }) => {
  const { workspacesInfo } = useSelector(getAllWorkspaces);
  const { userInfo } = useSelector(user);
  const dispatch = useDispatch();

  const onGetSingleWorkSpace = (item) => {
    if(item?.workspaceCurrentStatus === "freezed") {
          showNotification.error("This workspace is freezed");
          return;
        }
    if (userInfo) {
      const slug = item?.slug;
      const data = {
        slug: slug,
        isSelected: true,
      };
       navigateTo('/home');
       dispatch(changeWorkspaceResets());
      dispatch(getSingleWorkSpace(data));
      setShowWorkspace(false);
    }
  };

  const onCreateWorkspace = () => {
    setShowWorkspace(false);
    navigateTo("/get-started");
  };

  return (
    <div
      className={`dark:bg-dark-800 bg-white border-r dark:border-r-dark-700 border-gray-700 max-md:w-full max-md:justify-between p-2 flex md:flex-col items-center max-md:fixed max-md:bottom-0 remove-z-index add-z-index`}
    >
      <div className="flex md:flex-col gap-4 max-md:hidden">
        {workspacesInfo &&
          workspacesInfo?.workspaces?.length > 0 &&
          workspacesInfo?.workspaces?.map((w, index) => (
            <img
              key={index}
              onClick={() => onGetSingleWorkSpace(w)}
              className="rounded-md cursor-pointer hover:p-px duration-150 hover:border-[2px] dark:filter dark:brightness-90 w-[27px] h-[27px]"
              src={w?.logo ? w?.logo?.url : WorkspaceLogo}
              alt="workspaceLogo"
              width={30}
              height={30}
            />
          ))}
        <div
          onClick={onCreateWorkspace}
          className="rounded-md cursor-pointer flex justify-center items-center hover:p-px duration-150 hover:border-[2px] text-white   w-[28px] h-[28px]"
        >
          <Plus className="text-black dark:text-white" />
        </div>
      </div>
    </div>
  );
};

export default ShowSidebarWorkspace;
