import React from "react";
import { Minimize2, X } from "lucide-react";
import { useSelector } from "react-redux";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { liveHuddleStore } from "../../store/huddle/liveHuddleSlice";

export default function HuddleTopBar({
  participantsLength,
  onMinimize,
  onClose,
}) {
    const { channelId } =
      useSelector(liveHuddleStore);

  const { channels } = useSelector(myChannels);

  const huddleChannel =
    channels &&
    channels.find(
      (channel) => channel?._id === channelId
    );
  return (
    <div
      className="flex items-center justify-between px-4 md:px-6 py-3 sm:py-4 bg-gray-50 border-b border-gray-200 shadow-sm font-sans
        dark:bg-[#191B1E] !rounded-none dark:border-gray-700 dark:shadow-lg"
    >
      <div className="flex items-center gap-2">
        <span className="font-semibold sm:text-lg text-gray-800 dark:text-gray-100">
          🎧 Huddle in {huddleChannel?.name || "Unknown channel"}{" "}
          {/* Changed to grayscale */}
        </span>
        <span className="text-gray-600 text-sm dark:text-gray-400">
          ({participantsLength} person{participantsLength !== 1 ? "s" : ""})
        </span>
      </div>
    </div>
  );
}
