import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { wsMembers } from "../../store/workspace/workspaceMembersSlice";
import { addMemberInChannel } from "../../store/channels/actions";
import SpinLoader from "../common/Loader/SpinLoader";
import {
  addMemberStart,
  getAllChannelsMembers,
} from "../../store/channels/channelMembersSlice";

const AddPeopleInChannel = ({
  setAddPeople,
  addPeople,
  channelData,
  setEditSetting,
  setChannelDelete,
}) => {
  const modalVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const [addNewMember, setAddNewMember] = useState(false);
  const [selectedOption, setSelectedOption] = useState("add");
  const { workspaceMembers } = useSelector(wsMembers);
  const [searchTerm, setSearchTerm] = useState("");
  const [isSearcTerm, setIsSearchTerm] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const dispatch = useDispatch();
  const { success, amLoading, members } = useSelector(getAllChannelsMembers);
  const [filteredMembers, setFilteredMember] = useState([]);
  const [isFocused, setIsFocused] = useState(false);

  const tempMembers = React.useMemo(() => {
    return (
      workspaceMembers?.members?.filter(
        (wm) => !members?.members?.some((m) => wm.userId === m.userId)
      ) || []
    );
  }, [workspaceMembers, members]);

  const onSerachMembers = (e) => {
    const v = e.target.value;
    setSearchTerm(e.target.value);
    const fdMembers =
      tempMembers &&
      tempMembers?.filter((workspaceMember) =>
        workspaceMember?.userDisplay?.name
          .toLowerCase()
          .includes(v.toLowerCase())
      );
    setFilteredMember(fdMembers);
  };

  const handleSelectMember = (member) => {
    setSelectedMember(member);
    setSearchTerm(member?.userDisplay?.name);
    // setIsSearchTerm(false);
  };

  const handleAddMember = () => {
    if (selectedMember && channelData) {
      dispatch(addMemberStart());
      const channelId = channelData?._id;
      const data = {
        userId: selectedMember?.userId,
        workspaceId: selectedMember?.workspaceId,
      };
      dispatch(addMemberInChannel(data, channelId));
    }
  };

  useEffect(() => {
    if (tempMembers && tempMembers.length > 0) {
      setFilteredMember(tempMembers);
    }
  }, [tempMembers]);

  useEffect(() => {
    if (success) {
      if (setAddNewMember) {
        setAddNewMember(false);
      }
      if (setAddPeople) {
        setAddPeople(false);
      }
      if (setEditSetting) {
        setEditSetting(false);
      }
      if (setChannelDelete) {
        setChannelDelete(false);
      }
    }
  }, [success]);

  return (
    <AnimatePresence>
      <div className="fixed top-0 left-0 p-6 w-full h-screen z-[60] flex items-center justify-center">
        {/* OVERLAY */}
        <motion.div
          className="absolute top-0 left-0 bg-black opacity-50 w-full h-full"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={() => setAddPeople(false)}
        />

        {/* MODAL CONTAINER */}
        <motion.div
          className="overflow-hidden relative z-[61] min-h-[276px] dark:bg-[#1A1D21] rounded-md max-lg:w-full lg:max-w-[600px] max-md:max-h-[70vh] w-full !pr-0 bg-[#F8F8F8]"
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          transition={{ duration: 0.3 }}
        >
          {addNewMember ? (
            <form className="p-4 md:p-6 w-full">
              <div className="flex justify-between">
                <div className="text-dark-900 dark:text-[#d1d2d3] flex items-center gap-1.5 md:text-xl text-lg lg:text-[22px] font-bold">
                  Add people to{" "}
                  {channelData?.type === "private" ? (
                    <>
                      <Lock className="size-4 lg:size-[18px]" />{" "}
                    </>
                  ) : (
                    "# "
                  )}
                  {channelData?.name}
                </div>
                <X
                  onClick={() => setAddNewMember(false)}
                  className="size-6 lg:size-8 cursor-pointer relative left-1 cross-hover-effect text-dark-900 dark:text-[#d1d2d3]"
                />
              </div>
              <p className="text-dark-900 dark:text-[#d1d2d3] text-sm sm:text-[15px] leading-[142%] mt-1">
                You can also add email addresses of people who aren’t members of
              </p>
              <input
                className="w-full capitalize placeholder:text-[#7C7D81] h-11 focus:ring-3 focus:ring-[#1264a34f] focus:ring-offset-2 focus:ring-offset-[#1264a3] transition-all duration-150 ease-in-out border px-2 rounded-lg mt-4 !border-[#797c8180] font-medium outline-none text-[13px]"
                placeholder="Find members"
                type="text"
                value={searchTerm}
                onChange={(e) => onSerachMembers(e)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setTimeout(() => setIsFocused(false), 150)} // Delay to allow click
              />

              {/* {searchTerm && ( */}
              {isFocused && (
                <div
                  className={`
                    "mt-4 bg-white border rounded-lg relative top-2 shadow-md h-[87px] z-1 overflow-y-auto hide-scrollbar transition-all duration-200 ease-in-out transform 
                    ${
                      isFocused
                        ? "opacity-100 scale-100"
                        : "opacity-0 scale-95 pointer-events-none"
                    }
                `}
                >
                  {selectedMember ? null : filteredMembers?.length > 0 ? (
                    filteredMembers.map((member) => (
                      <div
                        key={member._id}
                        className="py-3 px-4 hover:bg-gray-100 dark:hover:bg-dark-700 dark:bg-[#1F2225] cursor-pointer flex items-center gap-2"
                        onMouseDown={() => handleSelectMember(member)}>
                        <img
                          src={member.userDisplay.avatar}
                          alt={member.userDisplay.name}
                          className="w-8 h-8 rounded-md"
                        />
                        <span className="text-black dark:text-white capitalize">
                          {member?.userDisplay?.name}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="p-2 text-gray-500 dark:bg-dark-700 dark:text-white">
                      No members found
                    </div>
                  )}
                </div>
              )}
              {/* // )} */}
              <div className="flex justify-end mt-6">
                <button
                  onClick={handleAddMember}
                  type="button"
                  className="border px-4 cursor-pointer hover:bg-transparent bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 rounded-lg font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900 flex justify-center absolute bottom-4 right-4 md:bottom-6 md:right-6"
                >
                  {amLoading ? <SpinLoader /> : "Done"}
                </button>
              </div>
            </form>
          ) : (
            <div className="p-4 md:p-6">
              <div className="flex justify-between">
                <h2 className="text-dark-900 dark:text-[#d1d2d3] md:text-xl text-lg lg:text-[22px] font-bold">
                  Anyone you add will be able to see all of the channel’s
                  contents
                </h2>
                <div className="size-6 lg:size-8">
                  <X
                    onClick={() => setAddPeople(false)}
                    className="w-full h-fit cursor-pointer top-[3px] relative left-1 cross-hover-effect text-dark-900 dark:text-[#d1d2d3]"
                  />
                </div>
              </div>
              <p className="leading-[142%] text-sm sm:text-[15px] text-dark-900 dark:text-[#d1d2d3] sm:mt-3 mt-2 lg:mt-4">
                New members will be able to see all of
                <span className="font-semibold"> {channelData?.name} </span>’s
                history, including any files that have been shared in the
                channel. If you’d like, you can create a new channel instead.
              </p>
              {/* <div className="space-y-4 mt-4">
                <label className="flex items-start cursor-pointer space-x-3">
                  <input
                    type="radio"
                    name="channelOption"
                    value="add"
                    checked={selectedOption === "add"}
                    onChange={() => setSelectedOption("add")}
                    className="mt-1 accent-blue-500"
                  />
                  <div>
                    <p className="text-dark-900 dark:text-[#d1d2d3] text-sm sm:text-[15px] font-bold leading-[142%]">
                      Add to {channelData?.name}
                    </p>
                    <p className="text-dark-900 dark:text-[#d1d2d3] text-sm sm:text-[15px] leading-[142%]">
                      Add new members to the existing channel
                    </p>
                  </div>
                </label>

                <label className="flex cursor-pointer items-start space-x-3">
                  <input
                    type="radio"
                    name="channelOption"
                    value="new"
                    checked={selectedOption === "new"}
                    onChange={() => setSelectedOption("new")}
                    className="mt-1 accent-blue-500"
                  />
                  <div>
                    <p className="text-dark-900 dark:text-[#d1d2d3] text-sm sm:text-[15px] font-bold leading-[142%]">
                      Create a new channel
                    </p>
                    <p className="text-dark-900 dark:text-[#d1d2d3] text-sm sm:text-[15px] leading-[142%]">
                      Slack will archive the existing channel and automatically
                      invite all of its members to a new channel.
                    </p>
                  </div>
                </label>
              </div> */}
              <div className="flex gap-4 sm:mt-6 mt-4 md:mt-8 lg:mt-12 justify-end w-full">
                <button
                  onClick={() => setAddPeople(false)}
                  className="border px-4 cursor-pointer dark:hover:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:hover:text-white text-sm dark:bg-white dark:text-dark-900 flex justify-center"
                >
                  Cancel
                </button>
                <button
                  className="border px-4 cursor-pointer bg-dark-900 dark:bg-[#1280C4] text-white duration-300 py-2 hover:bg-transparent rounded-md font-bold hover:text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
                  onClick={() => setAddNewMember(true)}
                >
                  Add to channel
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default AddPeopleInChannel;
