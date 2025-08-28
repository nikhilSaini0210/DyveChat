import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import ProfileImg from "../../assets/images/png/profile.png";
import { Lock } from "lucide-react";
import { FaRegEdit } from "react-icons/fa";

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
};

const recentData = [
  {
    type: "profile",
    name: "Diksha - EA",
    sub: "Diksha",
    icon: <img className="size-5" src={ProfileImg} alt="profile" />,
    status: "border-[2px]",
  },
  {
    type: "lock",
    name: "esign-by-dyve",
  },
  {
    type: "profile",
    name: "Harsh Sindhu",
    sub: "Harsh Sindhu",
    icon: <img className="size-5" src={ProfileImg} alt="profile" />,
    status: "bg-green-500",
  },
  {
    type: "edit",
    name: "New Message",
  },
  {
    type: "lock",
    name: "dev-aman",
  },
  {
    type: "lock",
    name: "esign-by-dyve",
  },
  {
    type: "lock",
    name: "hub-by-dyve",
  },
  {
    type: "lock",
    name: "deep",
  },
];

const CreateChannels = ({ setHistory }) => {
  return (
    <AnimatePresence> 
      <div className="fixed p-6 max-lg:flex max-lg:justify-center max-lg:items-center top-0 left-0 w-full h-screen z-50">
        {/* OVERLAY */}
        <motion.div
          className="absolute top-0 left-0 max-lg:bg-black w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setHistory(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="max-w-[360px] lg:top-7 border dark:!border-[#333639] lg:left-30 py-5 overflow-hidden shadow-2xl relative z-[52] bg-white dark:bg-[#222529] rounded-md w-full"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          <p className="px-6 text-[#1d1c1db3] text-sm font-medium dark:text-[#cacacb] dark:mb-1">Recents</p>

          {recentData.map((item, i) => (
            <div
              key={i}
              className="flex items-center gap-3 px-6 py-2 hover:bg-[#1264A3] group duration-300 cursor-pointer"
            >
              {item.type === "profile" && item.icon}
              {item.type === "lock" && (
                <Lock size={20} className="group-hover:text-white" />
              )}
              {item.type === "edit" && (
                <FaRegEdit size={20} className="group-hover:text-white" />
              )}
              <h3 className="text-sm leading-[142%] group-hover:text-white text-dark-900 dark:text-white font-bold">
                {item.name}
              </h3>
              {item.sub && (
                <>
                  <div className={`size-2.5 rounded-[2px] ${item.status}`} />
                  <p className="text-sm leading-[142%] group-hover:text-white text-dark-900 dark:text-white">
                    {item.sub}
                  </p>
                </>
              )}
            </div>
          ))}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CreateChannels;
