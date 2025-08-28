import { Plus } from "lucide-react";
import React, { useState } from "react";
import { motion } from "framer-motion";
import AddAWorkspace from "../company-data/AddAWorkspace";

const WorkspaceProfileImg = ({
  setImgModal,
  workspaces,
  userInfo,
  onGetSingleWorkSpace,
}) => {
  const [workspace, setWorkspace] = useState(false);

  const handleWorkspace = () => {
    setWorkspace(true);
  };

  return (
    <div className="fixed p-5 max-lg:top-0 -left-2 top-20 max-lg:left-0 z-[40] w-full h-screen max-lg:flex max-lg:items-center max-lg:justify-center">
      {/* OVERLAY */}
      <div
        onClick={() => setImgModal(false)}
        className="absolute top-0 left-0 max-lg:bg-black max-lg:opacity-60 w-full h-full z-[50]"
      />

      {/* MODAL CONTENT */}
      {workspace ? (
        <AddAWorkspace setWorkspace={setWorkspace} />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className="w-full sm:w-[300px] border overflow-hidden relative dark:!border-[#3A2D3E] shadow-2xl dark:bg-[#212428] p1-1 py-2 rounded-xl bg-white z-[80]"
          onMouseLeave={() => setImgModal(false)}
        >
          <div className="w-full h-full overflow-y-auto max-h-[390px] scrollbar">
            {workspaces?.length > 0 &&
              workspaces.map((workspace, index) => (
                <button
                  key={index}
                  onClick={() => onGetSingleWorkSpace(workspace)}
                  className="text-dark-900 text-sm cursor-pointer dark:text-white flex items-start py-2 flex-col w-full hover:bg-[#d1d2d326] duration-300"
                >
                  <div className="flex items-center justify-between">
                    <p className="px-4 font-semibold text-sm text-dark-900 dark:text-white">
                      {workspace?.name}
                    </p>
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
                  <p className="px-4 text-dark-900 dark:text-white">
                    {workspace?.createdBy?.email}
                  </p>
                </button>
              ))}
            <button
              onClick={handleWorkspace}
              className="text-dark-900 dark:text-white flex items-center cursor-pointer gap-3 py-2 mt-3 px-4 w-full hover:bg-[#d1d2d326] duration-300"
            >
              <Plus className="bg-gray-400 p-1 rounded-sm text-white" />
              Add a workspace
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default WorkspaceProfileImg;
