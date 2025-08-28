import { useState } from "react";
import JumpToDateCalendar from "./JumpToDateCalendar";

const SpecificDateSelector = ({
  setChooseSpecificDate,
  setSpecificDate,
  messageDates,
  handleJumpSpecificDate,
}) => {
  const formatDate = (date) => {
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  };

  const handleLastWeek = () => {
    const today = new Date();
    const dayOfWeek = today.getDay();

    const lastWeekStart = new Date(today);
    lastWeekStart.setDate(today.getDate() - dayOfWeek - 6);

    const lastWeekEnd = new Date(today);
    lastWeekEnd.setDate(today.getDate() - dayOfWeek);

    let currentDate = new Date(lastWeekStart);
    while (currentDate <= lastWeekEnd) {
      const formattedDate = formatDate(currentDate);
      if (messageDates.includes(formattedDate)) {
        setSpecificDate(formattedDate);
        setChooseSpecificDate(null);
        return;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    currentDate = new Date(lastWeekEnd);
    while (currentDate <= today) {
      currentDate.setDate(currentDate.getDate() + 1);
      const formattedDate = formatDate(currentDate);
      if (messageDates.includes(formattedDate)) {
        setSpecificDate(formattedDate);
        setChooseSpecificDate(null);
        return;
      }
    }

    if (messageDates.length > 0) {
      setSpecificDate(messageDates[0]);
      setChooseSpecificDate(null);
    }
  };

  const handleLastMonth = () => {
    const today = new Date();

    const lastMonthStart = new Date(
      today.getFullYear(),
      today.getMonth() - 1,
      1
    );
    const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);

    let currentDate = new Date(lastMonthStart);
    while (currentDate <= lastMonthEnd) {
      const formattedDate = formatDate(currentDate);
      if (messageDates.includes(formattedDate)) {
        setSpecificDate(formattedDate);
        setChooseSpecificDate(null);
        return;
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    currentDate = new Date(lastMonthEnd);
    while (currentDate <= today) {
      currentDate.setDate(currentDate.getDate() + 1);
      const formattedDate = formatDate(currentDate);
      if (messageDates.includes(formattedDate)) {
        setSpecificDate(formattedDate);
        setChooseSpecificDate(null);
        return;
      }
    }

    if (messageDates.length > 0) {
      setSpecificDate(messageDates[0]);
      setChooseSpecificDate(null);
    }
  };

  const handleBeginning = () => {
    setSpecificDate(messageDates[0]);
  };

  return (
    <div className="w-full">
      <div
        className="!fixed top-0 left-0 w-full h-screen z-[40]"
        onClick={() => setChooseSpecificDate(false)}
      ></div>
      <div className="absolute overflow-hidden top-0 left-1/2 -translate-x-1/2 bg-[#F8F8F8] shadow-[0_0_0_1px_#00000000,0_4px_12px_0_#0000001f] dark:bg-[#222529] !border-[#dcdcdc9f] dark:!border-[#382C3B] border pt-4 rounded-md z-50 w-[250px] sm:w-[300px] text-sm">
        <div>
          <p className="text-sm text-[#1d1c1db3] lg:px-6 px-4 dark:text-[#ADAEAF]">
            Jump to...
          </p>
          <button
            onClick={() => setSpecificDate("Today")}
            className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm mt-1"
          >
            Today
          </button>
          <button
            onClick={() => setSpecificDate("Yesterday")}
            className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
          >
            Yesterday
          </button>
          <button
            onClick={handleLastWeek}
            className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
          >
            Last week
          </button>
          <button
            onClick={handleLastMonth}
            className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
          >
            Last month
          </button>
          <button
            onClick={handleBeginning}
            className="w-full text-left py-1 lg:px-6 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm mb-1"
          >
            The very beginning
          </button>
        </div>
        <hr className="border-t border-[#dcdcdc] dark:border-dark-600" />
        <button
          className="w-full text-left py-1.5 sm:py-1.5 lg:px-6 px-4 mt-2 mb-3 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer text-sm"
          onClick={handleJumpSpecificDate}
        >
          Jump to a specific date
        </button>
      </div>
    </div>
  );
};

export default SpecificDateSelector;
