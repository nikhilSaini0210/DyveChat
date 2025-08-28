import React from "react";

const ChatUserInfoCard = ({
  user = {},
  onViewProfile,
  setShowProfileModal,
}) => {
  // Default user data with fallbacks
  const userData = {
    name: user.name || "User Name",
    avatar: user.avatar || "/api/placeholder/100/100",
    status: user.status || "active",
    ...user,
  };

  return (
    <div className="px-4 sm:px-5 pt-1 pb-4 sm:pb-6 mb-4 bg-white dark:bg-[#191B1E] text-gray-800 dark:text-white">
      <div className="flex justify-center">
        <div className="w-full">
          {/* Profile image and name */}
          <div className="flex items-center mb-2 sm:mb-4">
            {/* Profile picture */}
            <div className="mr-3 lg:mr-4">
              <img
                src={userData.avatar}
                alt={`${userData.name}'s profile`}
                className="size-10 sm:size-14 md:size-18 lg:size-24 object-cover rounded-md border border-gray-200 dark:border-gray-700"
              />
            </div>
            {/* Name and status */}
            <div>
              <div className="flex items-center">
                <h2 className="text-lg capitalize md:text-xl lg:text-2xl font-medium text-gray-900 dark:text-white">
                  {userData.name}
                </h2>
                {/* Status indicator (small green square) */}
                <div className="ml-2 w-2.5 h-2.5 rounded-[2px] bg-green-500"></div>
              </div>
            </div>
          </div>

          {/* Information text */}
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-200 mb-4">
            This conversation is just between{" "}
            <span className="text-blue-600 dark:text-[#4A8FE7] font-medium">
              @{userData.name}
            </span>{" "}
            and you. Check out their profile to learn more about them.
          </p>

          {/* View Profile button */}
          <div>
            <button
              onClick={() => setShowProfileModal(true)}
              className="border px-4 cursor-pointer dark:bg-[#1280C4] hover:bg-dark-900 hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 dark:text-white text-sm dark:hover:bg-white dark:hover:text-dark-900"
            >
              View Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatUserInfoCard;
