import React from "react";
import ChannelPopup from "./ChannelPopup";

const AddChannel = ({
  setShowChannelsFlow,
  handleCreateChannel,
  setChannelInput,
  setIsPrivateChannel,
  channelInput,
  setAddChannels,
  addChannels,
  isPrivateChannel,
}) => {
  // This component now directly shows the ChannelPopup when it's rendered
  return (
    <div className="fixed top-0 left-0 z-50 flex items-center justify-center w-full h-screen">
      {/* OVERLAY */}
      <div
        className="!bg-black z-[60] opacity-60 fixed top-0 left-0 w-full h-full"
        onClick={() => setAddChannels(false)}
      ></div>

      {/* MODAL CONTAINER */}
      <div className="overflow-hidden max-lg:m-6 relative z-[62] !bg-transparent !w-full !max-w-[1080px]">
        {/* CREATE CHANNEL POPUP */}
        <ChannelPopup
          isPrivateChannel={isPrivateChannel}
          channelInput={channelInput}
          setIsPrivateChannel={setIsPrivateChannel}
          setChannelInput={setChannelInput}
          handleCreateChannel={handleCreateChannel}
          setShowChannelsFlow={setShowChannelsFlow}
          setShowPopup={() => setAddChannels(false)} // Close the AddChannel modal when popup is closed
        />
      </div>
    </div>
  );
};

export default AddChannel;