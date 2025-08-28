import React from "react";
import { capitalize } from "../../utilis/nameCapitalize";

const ReactionBox = ({ reactions, emoji }) => {
  const userNames = reactions
    .map((r) => capitalize(r?.userDisplay?.name))
    .join(" and ");

  return (
    <div className="flex items-center space-x-1 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-1 rounded-xl shadow-lg backdrop-blur-sm">
      {/* Emoji with subtle background */}
      <div className="flex-shrink-0 w-5 h-5 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center">
        <span className="text-xs">{emoji}</span>
      </div>

      {/* Text content */}
      <div className="text-sm">
        <span className="font-medium text-slate-900 dark:text-slate-100">{userNames}</span>
        <span className="text-slate-600 dark:text-slate-400 ml-1">reacted</span>
      </div>

      {/* Tooltip arrow */}
      <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
        <div className="w-2 h-2 bg-white dark:bg-slate-800 border-r border-b border-slate-200 dark:border-slate-700 rotate-45"></div>
      </div>
    </div>
  );
};

export default ReactionBox;