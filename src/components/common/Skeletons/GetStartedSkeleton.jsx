import React from "react";

const GetStartedSkeleton = () => {
  return (
    <div className="p-6 max-w-[648px] w-full mx-auto mt-12">
      {/* <div className="bg-gray-800 p-4 rounded-md"> */}
      <div className="space-y-4">
        {[...Array(5)].map((_, index) => (
          <div
            key={index}
            className="bg-gray-800 animate-pulse p-6 rounded-md"
          />
        ))}
        {/* </div> */}
      </div>
    </div>
  );
};

export default GetStartedSkeleton;
