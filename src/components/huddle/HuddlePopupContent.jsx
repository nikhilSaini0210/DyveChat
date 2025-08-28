import React, { useEffect } from 'react';
import { X, Mic, MicOff, PhoneCall, Video, User } from 'lucide-react'; // Import Lucide icons
import ProfileImg from "../../assets/images/png/profile.png"

const HuddlePopupContent = () => {

  // Function to signal back to the opener (main window) and then close the popup
  const signalCloseToOpenerAndClose = () => {
    if (window.opener) {
      window.opener.postMessage({ type: 'HUDDLE_POPUP_CLOSED' }, window.location.origin);
    }
    window.close(); // Close this pop-up window
  };

  // If the window is closed by the user directly (e.g., browser tab close button)
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (window.opener) {
        window.opener.postMessage({ type: 'HUDDLE_POPUP_CLOSED' }, window.location.origin);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, []);

  return (
    // The main container fills the entire popup window
    <div>
      <div className="p-6 w-full h-screen flex flex-col items-center justify-between">
        {/* Middle Section - Huddle Info */}
        <div className="text-center flex-grow flex flex-col justify-center items-center">
          <h3 className="text-xl font-semibold mb-4">Invite to huddle</h3>
          <div className="w-28 h-28 rounded-3xl bg-purple-500 flex items-center justify-center mx-auto mb-4 border-2 border-purple-500 p-1 overflow-hidden">
            <img
              src={ProfileImg}
              alt="Nikhil Saini Avatar"
              className="w-full h-full"
            />
          </div>
          <p className="text-lg font-medium">Nikhil Saini</p>
          <p className="text-gray-400 text-sm">In the huddle</p>
        </div>
        {/* Bottom Section - Action Buttons */}
        <div className="flex justify-around w-full mt-6 space-x-4">
          {/* Decline button in pop-up */}
          <button
            onClick={signalCloseToOpenerAndClose}
            className="p-4 rounded-full bg-red-600 hover:bg-red-700 text-white flex items-center justify-center transition-colors duration-200"
            aria-label="Decline Huddle">
            <PhoneCall size={24} className="rotate-[135deg]" /> {/* Rotated PhoneCall for hang up */}
          </button>
          
          {/* Placeholder for other actions like mute/unmute */}
          {/* You might want state to toggle between Mic and MicOff */}
          <button className="p-4 rounded-full bg-gray-600 hover:bg-gray-700 text-white flex items-center justify-center transition-colors duration-200"
            aria-label="Mute/Unmute"
          >
            <MicOff size={24} /> {/* Example: MicOff, or Mic based on state */}
          </button>

          {/* Join button in pop-up - closes and signals */}
          <button
            onClick={signalCloseToOpenerAndClose}
            className="p-4 rounded-full bg-green-600 hover:bg-green-700 text-white flex items-center justify-center transition-colors duration-200"
            aria-label="Join Huddle"
          >
            <PhoneCall size={24} /> {/* PhoneCall icon for joining */}
          </button>
        </div>
      </div>
    </div>
  );
};

export default HuddlePopupContent;