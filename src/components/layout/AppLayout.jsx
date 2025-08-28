import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";
import ShowSidebarWorkspace from "../company-data/ShowSidebarWorkspace";
import Home from "../company-data/Home";
import ProfileModals from "../modals/ProfileModals";

export default function AppLayout({
  children,
  theme,
  toggleTheme,
  isWorkspace,
  workspaceName,
  workspaceLogo,
}) {
  const location = useLocation();

  // List of routes where Home component should be visible alongside the main content
  const homeVisibleRoutes = [
    "/home/channel/",
    "/home/dm/",
    "/home/new-messages",
    "/home/threads",
  ];
  const [showProfile, setShowProfile] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const shouldShowHome = homeVisibleRoutes.some((route) =>
    location.pathname.includes(route)
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (e) => {
      if (theme === "system") {
        toggleTheme(e.matches ? "dark" : "light");
      }
    };

    if (theme === "system") {
      toggleTheme(mediaQuery.matches ? "dark" : "light");
    }

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () =>
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
  }, [theme, toggleTheme]);

  const [showWorkspace, setShowWorkspace] = useState(false);
  const handleShowWorkspace = () => {
    setShowWorkspace(!showWorkspace);
  };

  const isBrowseChannelsRoute = location.pathname === "/browse-channels";
  const falseThread = document.querySelector(".false-threads");
  if (falseThread) {
    if (showProfile) {
      falseThread.classList.add("hidden");
      falseThread.classList.remove("inline-block");
    } else {
      falseThread.classList.remove("hidden");
      falseThread.classList.add("inline-block");
    }
  }

  return (
    <div
      className={`flex h-screen overflow-hidden ${
        theme === "dark" ? "dark" : ""
      }`}
    >
      <div className="flex flex-col flex-1 dark:bg-[#191B1E] bg-gray-100 overflow-hidden">
        <Header
          handleShowWorkspace={handleShowWorkspace}
          theme={theme}
          isWorkspace={isWorkspace}
          toggleTheme={toggleTheme}
          setShowProfile={setShowProfile}
          showProfile={showProfile}
          isDropdownOpen={isDropdownOpen}
          setIsDropdownOpen={setIsDropdownOpen}
        />
        <div className="flex max-md:flex-col max-md:justify-between flex-1">
          {showWorkspace && (
            <ShowSidebarWorkspace setShowWorkspace={setShowWorkspace} />
          )}
          <div className="max-md:hidden">
            <Sidebar
              theme={theme}
              isWorkspace={isWorkspace}
              workspaceName={workspaceName}
              workspaceLogo={workspaceLogo}
            />
          </div>

          {/* Show Home component when on channel or DM routes */}
          {shouldShowHome && <Home />}
          <main
            className={`md:flex-1 max-md:h-[calc(100vh-174px)] ${
              shouldShowHome ? "w-3/4" : "w-full"
            }`}
          >
            {children}
          </main>
          {showProfile && (
            <div className="h-[calc(100vh-57px)] lg:max-w-[400px] lg:w-full">
              <ProfileModals setShowProfile={setShowProfile} />
            </div>
          )}
          {!isBrowseChannelsRoute && (
            <div className="md:hidden">
              <Sidebar
                theme={theme}
                isWorkspace={isWorkspace}
                workspaceName={workspaceName}
                workspaceLogo={workspaceLogo}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
