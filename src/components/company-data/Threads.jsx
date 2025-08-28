import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import ProfileImg from "../../assets/images/png/profile.png";
import EnhancedInputBox from "../common/InputBox";
import { BookmarkPlus, SmilePlus, X } from "lucide-react";

const Threads = () => {
  const [newMessage, setNewMessage] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [threadsMessages, setThreadsMessages] = useState(true);
  const navigate = useNavigate()

  return (
    <div className="w-full h-full max-md:fixed max-md:left-0 max-md:top-0 max-md:w-full max-md:h-screen dark:bg-[#191B1E] z-10">
      <div className="text-lg font-bold text-dark-900 dark:text-white h-[43.53px] px-4 flex items-center dark:bg-[#191B1E] dark:border-b bg-white w-full justify-between">
        <div>Threads</div>
        <span onClick={() => navigate("/home")}>
          <X className="cross-hover-effect cursor-pointer md:hidden relative left-1" />
        </span>
      </div>
      <div className="p-4">
        <div className="font-bold text-dark-900 dark:text-white flex items-center gap-1 pl-1">
          <div className="flex items-center justify-center bg-dark-900 text-white text-[8px] rounded-[2px] font-medium w-[10px] h-[10px] leading-[125%] dark:bg-white dark:text-dark-900">
            3
          </div>{" "}
          Anshul, Harsh Sindhu, Nikhil Saini
        </div>
        <p className="text-xs dark:text-[#969598] text-[#616061] font-medium pl-1">
          Anshul and you
        </p>
        <div className="rounded-lg pb-4 dark:bg-[#191B1E] bg-white mt-4 border">
          <div className="flex px-4 mt-4 py-1 group dark:hover:bg-[#484b4f1a] hover:bg-[#F8F8F8] items-center gap-2 relative">
            <img
              className="rounded-lg cursor-pointer"
              width={36}
              height={36}
              src={ProfileImg}
              alt={`avatar`}
            />
            <div className="relative group w-full">
              <div className="flex items-center gap-1">
                <div className="text-[#1D1C1D] flex items-baseline gap-1 leading-[100%] text-sm dark:!text-[#CBCCCD] font-bold cursor-pointer capitalize">
                  Anshul
                </div>
                <span className="text-[#616061] dark:text-[#A1A1A3] text-[10px] font-normal leading-[100%]">
                  yesterday at 5 : 52PM
                </span>
              </div>
              <p className="text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal break-all text-wrap mt-1">
                Hello anshul
              </p>
            </div>
            <div
              className={`ml-auto absolute bg-white right-3 -top-3 px-2 py-1 border rounded-lg opacity-0 group-hover:opacity-100 sm:flex items-center gap-2 transition-opacity z-10 dark:bg-[#232325]`}
            >
              <>
                <button className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  <SmilePlus size={16} />
                </button>
                <button className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  <BookmarkPlus size={16} />
                </button>
              </>
            </div>
          </div>
          <div className="flex px-4 mt-4 py-1 group dark:hover:bg-[#484b4f1a] hover:bg-[#F8F8F8] items-center gap-2 relative">
            <img
              className="rounded-lg cursor-pointer"
              width={36}
              height={36}
              src={ProfileImg}
              alt={`avatar`}
            />
            <div className="relative group w-full">
              <div className="flex items-center gap-1">
                <div className="text-[#1D1C1D] flex items-baseline gap-1 leading-[100%] text-sm dark:!text-[#CBCCCD] font-bold cursor-pointer capitalize">
                  Anshul
                </div>
                <span className="text-[#616061] dark:text-[#A1A1A3] text-[10px] font-normal leading-[100%]">
                  yesterday at 5 : 52PM
                </span>
              </div>
              <p className="text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal break-all text-wrap mt-1">
                Hello anshul
              </p>
            </div>
            <div
              className={`ml-auto absolute right-3 -top-3 px-2 py-1 border rounded-lg opacity-0 group-hover:opacity-100 dark:bg-[#232325] sm:flex items-center gap-2 transition-opacity z-10`}
            >
              <>
                <button className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  <SmilePlus size={16} />
                </button>
                <button className="text-gray-500 cursor-pointer duration-300 hover:text-blue-500 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                  <BookmarkPlus size={16} />
                </button>
              </>
            </div>
          </div>

          {/* Chat input */}
          <div className="flex items-center mt-5 px-4">
            <EnhancedInputBox
              setNewMessage={setNewMessage}
              newMessage={newMessage}
              senderTo={"threads"}
              attachments={attachments}
              setAttachments={setAttachments}
              threadsMessages={threadsMessages}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Threads;