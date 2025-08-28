import React from "react";

const ImagesSkeleton = () => {
  // Create an empty array of length 3
  const boxes = Array.from({ length: 3 });
  const classes = [
    "rounded-md  border w-[22px] h-[22px] bg-white animate-pulse",
    "rounded-md  border absolute w-[22px] h-[22px] bg-white left-4.5 z-10 animate-pulse",
    "rounded-md  border absolute w-[22px] h-[22px] bg-white left-8 z-30 ",
  ];

  return (
    <div className="flex absolute -top-3 -left-10 animate-pulse w-fit">
      {boxes.map((_, index) => (
        <div
          key={index}
          className={classes[index] || classes[0]}
        />
      ))}
    </div>
  );
};

export default ImagesSkeleton;
