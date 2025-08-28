import React from "react";

const StatusSkeleton = () => {
  return (
    <div className="w-full">
      {/* <div className="bg-gray-800 p-4 rounded-md"> */}
        <div className="space-y-4">
          {[...Array(8)].map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between bg-gray-800 animate-pulse p-4 rounded-md"
            >
            </div>
          ))}
        {/* </div> */}
      </div>
    </div>
  );
};

export default StatusSkeleton;
