import { CircleUserRound, Plus, Search, X } from "lucide-react";
import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { navigateTo } from "../../utilis/navigationRef";
import { getLocalStorageItem } from "../../utilis/localStorage";
import { LOCAL_STORAGE_KEYS, SOCKET_EVENTS } from "../../service/config";
import { onEmitSocket } from "../../service/Sockets/socket";
import { useDispatch } from "react-redux";
import { alreadyInDm } from "../../store/messages/unReadCounterSlice";

const AddAWorkspace = ({ setWorkspace }) => {
  const dispatch = useDispatch();
  const onCreateWorkspace = async () => {
    setWorkspace(false);
    navigateTo("/get-started");
    
    const sto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.DM_CRE);
    if (sto) {
      await onEmitSocket({
        event: SOCKET_EVENTS.EMITTER.DM_CLOSED,
        data: sto,
      });
    }
    const cto = await getLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_CRE);

    if (cto) {
      await onEmitSocket({
        event: "channel-viewed",
        data: cto,
      });
    }
    dispatch(alreadyInDm(null));
  };

  return (
    <div
      className="fixed top-0 left-0 z-[70] flex items-center h-screen w-full justify-center"
      onClick={() => setWorkspace(false)}
    >
      <AnimatePresence>
        <div className="fixed inset-0 z-[71] bg-black opacity-70 flex items-center justify-center"></div>
        <motion.div
          initial={{ opacity: 0, scale: 1.2 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="w-full sm:w-[500px] m-6 dark:bg-[#212428] bg-white py-3 z-[200] relative rounded-md shadow-xl"
        >
          <div className="w-full">
            <div className="flex items-center justify-between pl-5 pr-3">
              <div className="text-dark-900 dark:text-white font-semibold sm:font-bold text-lg md:text-xl">
                Add a workspace
              </div>
              <div className="p-1 duration-300 rounded-lg dark:group-hover:bg-dark-700 hover:bg-[#1d1c1d0f]">
                <X
                  className="text-dark-900 cross-hover-effect dark:text-white cursor-pointer"
                  onClick={() => setWorkspace(false)}
                />
              </div>
            </div>
            <div>
              <div className="py-2 px-3 pl-5 hover:bg-[#eaeaea] dark:hover:bg-dark-700 group cursor-pointer duration-200 text-[#1c1d1c] dark:text-white w-full flex items-center gap-3 mt-3">
                <div className="p-2 rounded-lg group-hover:bg-white dark:group-hover:bg-[#7d7c7c12] bg-[#1d1c1d0f]">
                  <CircleUserRound className="text-dark-900 dark:text-white" />
                </div>
                Sign In to another workspace
              </div>
              {/* <div className="py-2 px-3 sm:px-5 hover:bg-[#eaeaea] dark:hover:bg-dark-700 group cursor-pointer duration-200 text-[#1c1d1c] dark:text-white w-full flex items-center gap-3 rounded-md">
                <div className="p-2 rounded-lg group-hover:bg-white dark:group-hover:bg-dark-800 bg-[#1d1c1d0f]">
                  <Search className="text-dark-900 dark:text-white" />
                </div>
                Find workspace
              </div> */}
              <div
                onClick={onCreateWorkspace}
                className="py-2 px-3 pl-5 hover:bg-[#eaeaea] dark:hover:bg-dark-700 group cursor-pointer duration-200 text-[#1c1d1c] dark:text-white w-full flex items-center gap-3"
              >
                <div className="p-2 rounded-lg group-hover:bg-white dark:group-hover:bg-[#7d7c7c12] bg-[#1d1c1d0f]">
                  <Plus className="text-dark-900 dark:text-white" />
                </div>
                Create a new workspace
              </div>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default AddAWorkspace;
