import { BsClockHistory } from "react-icons/bs";
import CurrentTime from "../common/CurrentTime";
import SlackChatImg from "../../assets/images/png/slack-chat.png";
import { ChevronDown, Download } from "lucide-react";
import ProfileImg from "../../assets/images/png/profile.png";
import { SelectEmojiIcons } from "../common/Icons";
import { FaFileAudio } from "react-icons/fa";
import InputBox from "../common/InputBox";
import { useSelector } from "react-redux";
import { getChannel } from "../../store/channels/channelSlice";
import RecentHistory from "../../components/modals/RecentHistory";
import { useState } from "react";

const NewMemberChatInterface = ({ selectedMembers }) => {
  const [newMessageToMember, setNewMessageToMember] = useState(true);
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "Anshul",
      text: "Hey, any update on this?",
      timestamp: "07:15",
      reactions: [{ emoji: "👍", count: 1 }],
    },
    {
      id: 2,
      sender: "Dennis",
      text: "This is the fun part. Even trees need a friend. We all need friends. We need dark in order to show light.",
      timestamp: "07:17",
      attachment: {
        name: "Screenshot 2022-11-09 at 18.34.33.png",
        url: SlackChatImg,
        type: "image",
        size: 256000,
      },
      reactions: [{ emoji: "👍", count: 1 }],
      replies: [
        { id: 101, sender: "Jane", text: "Looks good!" },
        { id: 102, sender: "Mike", text: "Great work!" },
        { id: 103, sender: "Alex", text: "Can we add more details?" },
        { id: 104, sender: "Sarah", text: "Amazing progress!" },
      ],
    },
    {
      id: 3,
      sender: "Sarah",
      text: "Here's the document I mentioned",
      timestamp: "09:42",
      attachment: {
        name: "Project_Report.pdf",
        type: "pdf",
        size: 1456000,
        url: "#", // In a real app, this would be a real URL
      },
      reactions: [],
    },
    {
      id: 4,
      sender: "Mark",
      text: "Here's a list of tasks to complete:\n1. Update the documentation\n2. Fix the bug in login page\n3. Add new features\n4. Test everything",
      timestamp: "10:15",
      reactions: [],
    },
    {
      id: 5,
      sender: "Tanya",
      text: "Things we need for the meeting:\n- Presentation slides\n- Demo ready\n- Market research data\n- Questions for discussion",
      timestamp: "11:30",
      reactions: [{ emoji: "🙌", count: 2 }],
    },
  ]);

  const handleSendMessage = (messageData) => {
    // Create a new message object
    const newMessageObj = {
      id: Date.now(),
      sender: "You",
      text: messageData.text,
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      reactions: [],
    };

    // If there are attachments, add them to the message
    if (messageData.attachments && messageData.attachments.length > 0) {
      // We'll just use the first attachment for simplicity
      // In a real app, you might support multiple attachments
      const firstAttachment = messageData.attachments[0];

      // Determine file type more precisely
      let fileType;
      if (firstAttachment.isImage) {
        fileType = "image";
      } else if (firstAttachment.isVideo) {
        fileType = "video";
      } else if (firstAttachment.isAudio) {
        fileType = "audio";
      } else {
        // Try to determine type from file extension
        const extension = firstAttachment.name.split(".").pop().toLowerCase();
        if (["pdf"].includes(extension)) {
          fileType = "pdf";
        } else if (["doc", "docx"].includes(extension)) {
          fileType = "word";
        } else if (["xls", "xlsx", "csv"].includes(extension)) {
          fileType = "excel";
        } else {
          fileType = "file"; // Generic file type
        }
      }

      newMessageObj.attachment = {
        name: firstAttachment.name,
        type: fileType,
        extension: firstAttachment.name.split(".").pop().toLowerCase(),
        url: firstAttachment.preview || "#", // Use the actual preview URL
        size: firstAttachment.size,
      };
    }

    // Add message to state
    setMessages([...messages, newMessageObj]);
  };

  const [newMessage, setNewMessage] = useState("");
  const { channel: channelData } = useSelector(getChannel);
  const [attachments, setAttachments] = useState([]);

  return (
    <div className="h-screen absolute top-0 w-full md:pb-12">
      <div className="flex flex-col justify-between h-full relative">
        <div className="overflow-y-scroll">
          {selectedMembers.length === 1 && (
            <div className="flex-1 relative mt-[104px] z-0 scrollbar overflow-y-scroll !pr-0 space-y-3 mb-4">
              {/* Dynamically render messages from state */}
              {messages.map((message, index) => (
                <div
                  key={message.id}
                  className="w-full mt-3 px-1 pl-3 sm:pl-5 pr-3"
                >
                  <div className="flex gap-3">
                    <div className="group relative size-9">
                      <img
                        className="size-9 cursor-pointer h-fit"
                        width={36}
                        height={36}
                        src={ProfileImg}
                        alt="profile image"
                      />
                      <div className="absolute top-[30px] hidden group-hover:inline-block left-0 mt-2 z-[500] bg-white dark:bg-[#1A1D21] border text-white py-4 rounded-lg shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] w-[320px] sm:w-[340px]">
                        <div className="flex items-center gap-3 px-4 border-b pb-4">
                          <img
                            src={ProfileImg}
                            alt="Profile"
                            className="md:size-12 sm:size-10 size-10 lg:size-[72px] rounded-md"
                          />
                          <div className="font-bold text-[15px] text-dark-900 dark:text-[#d1d2d3] leading-[100%]">
                            {message.sender}
                          </div>
                          <span className="w-2 h-2 bg-[#3daa7c] rounded-full" />
                        </div>
                        <div className="flex px-4 pt-4 items-center gap-1 font-normal text-[15px] dark:text-[#d1d2d3] leading-[100%]">
                          <BsClockHistory className="text-black dark:text-white" />
                          <CurrentTime className="text-[15px] dark:!text-[#d1d2d3] leading-[100%]" />{" "}
                          <p className="text-dark-900 dark:text-[#d1d2d3]">
                            Local Time
                          </p>
                        </div>
                        <div className="mt-4 px-4 flex gap-2">
                          <button className="text-sm border dark:text-[#d1d2d3] text-dark-900 rounded-md h-7 w-full dark:hover:bg-dark-700 cursor-pointer duration-300 hover:bg-[#d1d2d36b] font-bold">
                            Set a status
                          </button>
                          <button className="text-sm border dark:text-[#d1d2d3] text-dark-900 rounded-md h-7 w-full dark:hover:bg-dark-700 cursor-pointer duration-300 font-bold hover:bg-[#d1d2d36b]">
                            Upload Photo
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="w-full">
                      <div className="text-[#1D1C1D] flex items-center text-sm dark:!text-[#CBCCCD] font-bold leading-[100%]">
                        <div className="relative group">
                          <div className="text-[#1D1C1D] text-sm dark:!text-[#CBCCCD] font-bold leading-[100%] hover:underline cursor-pointer">
                            {message.sender}
                          </div>
                          {/* Hover Card */}
                          <div className="absolute top-2 hidden group-hover:inline-block left-0 mt-2 z-[500] bg-white dark:bg-[#1A1D21] border text-white py-4 rounded-lg shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] w-[320px] sm:w-[340px]">
                            <div className="flex items-center gap-3 px-4 border-b pb-4">
                              <img
                                src={ProfileImg}
                                alt="Profile"
                                className="md:size-12 sm:size-10 size-10 lg:size-[72px] rounded-md"
                              />
                              <div className="font-bold text-[15px] text-dark-900 dark:text-[#d1d2d3] leading-[100%]">
                                {message.sender}
                              </div>
                              <span className="w-2 h-2 bg-[#3daa7c] rounded-full" />
                            </div>
                            <div className="flex px-4 pt-4 items-center gap-1 font-normal text-[15px] dark:text-[#d1d2d3] leading-[100%]">
                              <BsClockHistory className="text-black dark:text-white" />
                              <CurrentTime className="text-[15px] dark:!text-[#d1d2d3] leading-[100%]" />{" "}
                              <p className="text-dark-900 dark:text-[#d1d2d3]">
                                Local Time
                              </p>
                            </div>
                            <div className="mt-4 px-4 flex gap-2">
                              <button className="text-sm border dark:text-[#d1d2d3] text-dark-900 rounded-md h-7 w-full dark:hover:bg-dark-700 cursor-pointer duration-300 hover:bg-[#d1d2d36b]">
                                Set a status
                              </button>
                              <button className="text-sm border dark:text-[#d1d2d3] text-dark-900 rounded-md h-7 w-full dark:hover:bg-dark-700 cursor-pointer duration-300 hover:bg-[#d1d2d36b]">
                                Upload Photo
                              </button>
                            </div>
                          </div>
                        </div>
                        <span className="text-[#434348] dark:text-[#A1A1A3] font-medium text-xs ml-1">
                          {message.timestamp}
                        </span>
                      </div>
                      {message.text && (
                        <div className="text-[13px] text-[#1c1d1c] dark:text-[#CBCCCD] font-normal mt-1 text-wrap prose-sm prose dark:prose-invert">
                          {message.text}
                        </div>
                      )}
                      {/* Render attachment based on type */}
                      {message.attachment && (
                        <div className="mt-2">
                          {/* Image type */}
                          {message.attachment.type === "image" && (
                            <div>
                              <p className="text-xs leading-[100%] text-dark-700 dark:text-[#898989] my-1">
                                {message.attachment.name}
                              </p>
                              <img
                                className="md:max-w-[352px] rounded-lg object-cover object-center mt-2 h-[183px]"
                                src={message.attachment.url || SlackChatImg}
                                width={352}
                                height={183}
                                alt={message.attachment.name}
                              />
                            </div>
                          )}

                          {/* Video type */}
                          <div>
                            <p className="text-xs leading-[100%] text-dark-700 dark:text-[#898989] my-1">
                              {message.attachment.name}
                            </p>
                            <video
                              className="md:max-w-[352px] rounded-lg mt-2"
                              width={352}
                              height={183}
                              controls
                            >
                              <source
                                src={message.attachment.url}
                                type="video/mp4"
                              />
                              Your browser does not support the video tag.
                            </video>
                          </div>
                        </div>
                      )}

                      {/* Reactions section */}
                      <div className="flex items-center gap-1 mt-2">
                        {message.reactions &&
                          message.reactions.map((reaction, i) => (
                            <div
                              key={`${message.id}-reaction-${i}`}
                              onClick={() =>
                                handleAddReaction(message.id, reaction.emoji)
                              }
                              className="h-5 min-w-9 rounded-[50px] bg-[#005998] flex justify-center items-center gap-[3px] text-white dark:text-[#CBCCCD] text-[10px] cursor-pointer px-1"
                            >
                              {reaction.emoji}
                              <span>{reaction.count}</span>
                            </div>
                          ))}
                        <div
                          className="cursor-pointer dark:bg-[#1F2125] w-[30px] h-5 rounded-[50px] flex items-center justify-center"
                          onClick={() => handleAddReaction(message.id)}
                        >
                          <SelectEmojiIcons />
                        </div>
                      </div>

                      {/* Show replies if message has them */}
                      {message.replies && message.replies.length > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <div className="flex items-center gap-1">
                            <img
                              className="size-[20px] rounded-sm"
                              src={ProfileImg}
                              alt="profile image"
                            />
                            <img
                              className="size-[20px] rounded-sm"
                              src={ProfileImg}
                              alt="profile image"
                            />
                          </div>
                          <div className="text-[#1264a3] dark:text-[#0091CA] text-xs leading-[100%] font-medium">
                            <span className="cursor-pointer">
                              {message.replies.length} replies
                            </span>{" "}
                            <span className="text-dark-900">
                              Last reply today at 08:05
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          {selectedMembers.length > 1 && (
            <div className="p-5 max-md:mt-[140px] mt-[104px]">
              <div className="flex items-center gap-3">
                <img
                  src={ProfileImg}
                  alt="profile image"
                  className="cursor-pointer"
                  width={56}
                  height={56}
                />
                <img
                  src={ProfileImg}
                  alt="profile image"
                  className="cursor-pointer"
                  width={56}
                  height={56}
                />
              </div>
              <div className="text-dark-900 max-md:text-sm dark:text-white mt-4 leading-[133%]">
                This is the very beginning of your direct message history with{" "}
                <span className="bg-[#1d9bd11a] dark:text-blue-500 text-[#1264a3] px-1 py-1 rounded-sm">
                  @Abhilash MS
                </span>{" "}
                and{" "}
                <span className="bg-[#1d9bd11a] dark:text-blue-500 text-[#1264a3] px-1 py-1 rounded-sm">
                  @Anshul
                </span>
              </div>
              <p className="p-2 max-md:text-sm max-sm:text-xs bg-[#f2c74433] dark:text-white text-dark-900 mt-6">
                You have not yet allowed desktop notifications. Open the{" "}
                <span className="text-[#1264a3] dark:text-blue-400">Preferences Dialog</span>{" "} and
                follow the instructions to set them up.
              </p>
            </div>
          )}
        </div>
        <div className="h-fit p-5 w-full">
          <InputBox
            setNewMessage={setNewMessage}
            newMessage={newMessage}
            channelId={channelData?.name}
            attachments={attachments}
            newMessageToMember={newMessageToMember}
            setAttachments={setAttachments}
            onSendMessage={handleSendMessage}
          />
        </div>
      </div>
    </div>
  );
};

export default NewMemberChatInterface;
