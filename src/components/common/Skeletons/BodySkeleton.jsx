import React from "react";

const BodySkeleton = () => {
  return (
    <div
      className="flex h-screen  !bg-[#572858] dark:!bg-[#191B1E] border-b"
    >
      {/* Sidebar */}
      <div
        className="w-[250px] border-r"
      >
        <div
          className="w-[250px] mt-11 border-b"
        />
        <div
          className="w-[250px] mt-50 border-b"
        />
        <div
          className="w-[250px] mt-30 border-b"
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 !bg-[#FFFFFF] dark:!bg-[#191B1E]">
        <div
          className="flex-1 mt-10 border-b"
        />
      </div>
    </div>
  );
};

export default BodySkeleton;
