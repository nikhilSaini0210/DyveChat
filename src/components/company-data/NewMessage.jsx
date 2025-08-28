import React, { useState } from "react";
import InputBox from "../common/InputBox";
import RecentHistory from "../../components/modals/RecentHistory";
import AllMembers from "../modals/AllMembers";
import NewMemberChatInterface from "./NewMemberChatInterface";
import { useSelector } from "react-redux";
import { getChannel } from "../../store/channels/channelSlice";
import SlackChatImg from "../../assets/images/png/slack-chat.png";
import ProfileImg from "../../assets/images/png/profile.png";
import { X } from "lucide-react";
import { LeftArrowIcon } from "../common/Icons";
import { BiLeftArrowCircle } from "react-icons/bi";
import { useNavigate } from "react-router-dom";

const NewMessage = () => {
  const [allMembers, setAllMembers] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");

  const handleAllMembers = () => {
    setAllMembers(true);
  };

  const navigate = useNavigate();

  const goOnPreviousRoute = () => {
    navigate(-1);
  };

  return (
    <div className="bg-[#F8F8F8] max-md:fixed max-md:top-0 max-md:left-0 dark:bg-[#222529] h-full relative max-md:w-full max-md:z-50">
      <div className="bg-white dark:bg-[#1A1D21] pt-[13px] relative z-10">
        <div className="w-full border-b px-5 shadow-[0_4px_12px_-2px_#0000001a]">
          <div className="dark:text-[#d1d2d3] text-dark-900 text-lg font-bold flex items-center gap-2 leading-[133%]">
            <span className="md:hidden" onClick={goOnPreviousRoute}>
              <BiLeftArrowCircle />
            </span>{" "}
            New message{" "}
            <span className="dark:text-[#e8e8e8b3] max-md:!hidden dark:inline-block hidden text-xs font-normal">
              Saved 16 minutes ago
            </span>
          </div>
          <div
            className="mt-2 py-3 text-[#605F62] flex-wrap dark:text-[#9a9b9e] text-sm flex max-md:overflow-x-scroll w-full items-center gap-3 "
            onClick={handleAllMembers}
          >
            <span>To : </span>
            {selectedMembers.map((member, index) => (
              <div
                key={index}
                className="flex items-center w-fit gap-2 px-2 py-1 bg-[#E8F5FE] dark:bg-[#2c2f33] rounded-md"
              >
                <img
                  src={ProfileImg}
                  alt="profile"
                  className="w-5 h-5 rounded-full"
                />
                <div className="text-dark-900 text-nowrap max-sm:text-xs dark:text-white font-semibold text-sm">
                  {member.name}
                </div>
                <div
                  className="text-gray-500 relative -top-[2px] hover:text-black dark:hover:text-white size-2"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedMembers((prev) =>
                      prev.filter((m) => m.name !== member.name)
                    );
                  }}
                >
                  <X size={14} />
                </div>
              </div>
            ))}
            <div className="flex items-center gap-2 w-[85%]">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="placeholder:text-[#605F62] dark:placeholder:text-[#9a9b9e] text-ellipsis max-sm:text-xs w-full outline-none text-sm bg-transparent min-w-[150px]"
                placeholder="#a-channel, @somebody, or somebody@example.com"
              />
            </div>
          </div>
        </div>
      </div>
      <div className="relative mx-6">
        {allMembers && (
          <AllMembers
            setAllMembers={setAllMembers}
            setSelectedMembers={setSelectedMembers}
            setSearchTerm={setSearchTerm}
            selectedMembers={selectedMembers}
            searchTerm={searchTerm}
          />
        )}
      </div>
      {/* {selectedMembers.length > 0 && <NewMemberChatInterface />} */}
      <NewMemberChatInterface selectedMembers={selectedMembers} />
    </div>
  );
};

export default NewMessage;
