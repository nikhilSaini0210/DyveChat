import { ChevronDown } from "lucide-react";
import React from "react";

const DateDivider = ({ messageDate, handleSpecificDate, currentDate }) => {
  let isLineVisible = false;

  if (messageDate !== currentDate) {
    isLineVisible = true;
  }

  const onPresss = () => {
    if (handleSpecificDate) {
      handleSpecificDate(messageDate);
    }
  };

  // bg-white/95 dark:bg-[#191B1E]/95 backdrop-blur-sm
  return (
    <div className="sticky top-0 z-999">
      <div
        className={`flex items-center gap-3 px-4 py-2 ${
          !isLineVisible ? "justify-center" : ""
        }`}
      >
        {isLineVisible && (
          <div className="h-[1px] flex-grow bg-[#EAEAEA] dark:bg-[#2A282E]" />
        )}
        <div
          className="border rounded-[20px] flex items-center gap-1 justify-center h-8 px-4 dark:!border-[#2A282E] shadow-sm cursor-pointer text-xs bg-white dark:bg-[#191B1E] text-dark-900 dark:text-[#CBCCCD]"
          onClick={onPresss}
        >
          {messageDate}
          <ChevronDown size={12} />
        </div>
        {isLineVisible && (
          <div className="h-[1px] flex-grow bg-[#EAEAEA] dark:bg-[#2A282E]" />
        )}
      </div>
    </div>
  );
};

export default DateDivider;
