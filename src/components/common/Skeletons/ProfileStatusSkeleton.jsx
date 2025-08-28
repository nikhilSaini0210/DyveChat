import React from "react";

const ProfileStatusSkeleton = () => {
  return (
    <div className="px-3 md:px-5 lg:px-7">
      <div className="space-y-3">
        {/* Skeleton items */}
        {[...Array(4)].map((_, index) => (
          <div
            key={index}
            className="flex items-center rounded-sm justify-between py-5 p-3 bg-[#3130353b] animate-pulse"
          >
          </div>
        ))}
      </div>
    </div>
  );
};

export default ProfileStatusSkeleton;
