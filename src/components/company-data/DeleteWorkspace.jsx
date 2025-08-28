import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import { deleteWorkSpace } from "../../store/workspace/actions";
import {
  clearDeleteState,
  deleteWorkspace,
} from "../../store/workspace/deleteSlice";
import SpinLoader from "../common/Loader/SpinLoader";
import { motion, AnimatePresence } from "framer-motion";
import { changeWorkspaceResets } from "../../store/resetAllStates/changeWorkspaceReset";
import { navigateTo } from "../../utilis/navigationRef";
import { showNotification } from "../../service/Notification/notificationToast";

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

const DeleteWorkspace = ({ setIsDelete }) => {
  const dispatch = useDispatch();
  const { workspaceInfo } = useSelector(selectedWorkspace);
  const { loading, success } = useSelector(deleteWorkspace);

  const onDeleteWorkspace = () => {
    if (workspaceInfo) {
      const slug = workspaceInfo?.slug;
      dispatch(deleteWorkSpace(slug));
      navigateTo("/home");
      dispatch(changeWorkspaceResets());
    } else {
      showNotification.error("Workspace info is not available");
    }
  };

  useEffect(() => {
    if (success) {
      setIsDelete(false);
      dispatch(clearDeleteState());
    }
  }, [dispatch, setIsDelete, success]);

  return (
    <AnimatePresence>
      <div className="w-full h-full fixed top-0 left-0 flex items-center justify-center z-[999]">
        {/* Overlay */}
        <motion.div
          className="absolute w-full h-full top-0 left-0 bg-black z-[105]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.45 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setIsDelete(false)}
        />

        {/* Modal */}
        <motion.div
          className="w-[500px] bg-white py-5 z-[200] relative rounded-md"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <div className="flex items-center justify-between px-5">
            <div className="text-black font-bold text-2xl">
              Delete workspace
            </div>
          </div>
          <div className="px-5 mt-5">
            <p className="text-black text-sm">
              Are you sure you want to delete the workspace{" "}
              <span className="font-bold">{workspaceInfo?.name}</span>? This
              action cannot be undone.
            </p>
          </div>
          <div className="flex items-center justify-between px-5 mt-5">
            <button
              disabled={loading}
              className="bg-[#1264A3] cursor-pointer w-[100px] h-[35px] items-center flex justify-center text-white py-2 px-4 rounded-md"
              onClick={onDeleteWorkspace}
            >
              {loading ? <SpinLoader /> : "Delete"}
            </button>
            <button
              disabled={loading}
              className="bg-gray-300 cursor-pointer w-[100px] h-[35px] items-center flex justify-center text-black py-2 px-4 rounded-md"
              onClick={() => setIsDelete(false)}
            >
              Cancel
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default DeleteWorkspace;
