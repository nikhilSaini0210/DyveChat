import React from "react";
import { GrSystem } from "react-icons/gr";
import { MdDarkMode, MdLightMode } from "react-icons/md";

const PreferencesTabsData = ({activeTab, theme, toggleTheme}) => {
  return (
    <div>
        {/* APPEARENCE TAB DATA */}
      {activeTab === "Appearence" && (
        <div>
          <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">
            Color Mode
          </h4>
          <p className="mb-2 text-[#1D1C1D] dark:text-white">
            Choose if Slack’s appearance should be light or dark, or follow your
            computer’s settings
          </p>
          <div className="flex gap-2 sm:gap-4 mt-4">
            <button
              className={`flex justify-center w-full items-center gap-3 border px-2 sm:px-4 cursor-pointer hover:bg-dark-900 dark:bg-white hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 text-sm dark:hover:!bg-white dark:hover:text-dark-900 ${
                theme === "light"
                  ? "!bg-[#1280c4] text-white"
                  : ""
              }`}
              onClick={() => {
                if (theme !== "light") toggleTheme();
              }}
            >
              <MdLightMode /> Light
            </button>
            <button
              className={`flex justify-center w-full items-center gap-3 border px-4 cursor-pointer hover:bg-dark-900 dark:bg-white hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 text-sm dark:hover:!bg-white dark:hover:text-dark-900 ${
                theme === "dark"
                  ? "!bg-[#1280c4] text-white"
                  : ""
              }`}
              onClick={() => {
                if (theme !== "dark") toggleTheme();
              }}
            >
              <MdDarkMode /> Dark
            </button>
            <button
              className={`flex justify-center w-full items-center gap-3 border px-4 cursor-pointer hover:bg-dark-900 dark:bg-white hover:text-white duration-300 py-2 rounded-md font-bold text-dark-900 text-sm dark:hover:!bg-white dark:hover:text-dark-900 ${
                theme === "system"
                  ? "!bg-[#1280c4] text-white"
                  : ""
              }`}
              onClick={() => {
                // You'll need to implement system theme detection
                // For now, we'll just set it to dark
                if (theme !== "system") {
                  const systemTheme = window.matchMedia(
                    "(prefers-color-scheme: dark)"
                  ).matches
                    ? "dark"
                    : "light";
                  setTheme(systemTheme);
                }
              }}
            >
              <GrSystem /> System
            </button>
          </div>
        </div>
      )}
      {activeTab === "Notification" && (
        <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">
          Notification
        </h4>
      )}
      {activeTab === "VIP" && (
        <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">VIP</h4>
      )}
      {activeTab === "Navigation" && (
        <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">
          Navigation
        </h4>
      )}
      {activeTab === "Home" && (
        <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">Home</h4>
      )}
      {activeTab === "Messages & Media" && (
        <h4 className="mb-2 font-bold text-[#1D1C1D] dark:text-white">
          Messages & Media
        </h4>
      )}
    </div>
  );
};

export default PreferencesTabsData;
