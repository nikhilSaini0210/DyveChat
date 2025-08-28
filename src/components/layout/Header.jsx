import React, { useState, useRef, useEffect } from "react";
import { FilterIcon, SearchIcon } from "../common/Icons";
import PreferencesModal from "../company-data/PreferencesModal";
import HeaderData from "../company-data/HeaderData";
import { useSelector } from "react-redux";
import { selectedWorkspace } from "../../store/workspace/selectedWorkspaceSlice";
import HeaderSkeleton from "../common/Skeletons/HeaderSkeleton";
import { profile } from "../../store/profile/slice";
import { getAllWorkspaces } from "../../store/workspace/slice";
import { workspaceProfile } from "../../store/workspaceProfile/slice";
import { myChannels } from "../../store/channels/mychannelsSlice";
import { allDms } from "../../store/messages/dmsSlice";
import { singleWorkspace } from "../../store/workspace/singleWorkSpaceSlice";
import FullPageLoader from "../common/Loader/FullPageLoader";
import { deleteWorkspace } from "../../store/workspace/deleteSlice";
import { Search } from "lucide-react";

export default function Header({
  theme,
  toggleTheme,
  handleShowWorkspace,
  isWorkspace,
  setShowProfile,
  showProfile,
  isDropdownOpen,
  setIsDropdownOpen
}) {
  const [showPreferencesModal, setShowPreferencesModal] = useState(false);
  const dropdownRef = useRef();
  const [search, setSearch] = useState("");
  const {
    workspaceInfo,
    success,
    isLoading: selectedLoading,
  } = useSelector(selectedWorkspace);
  const [placeholder, setPlaceHolder] = useState("");
  const { loading: pLoading } = useSelector(profile);
  const { loading: allLoading } = useSelector(getAllWorkspaces);
  const { loading: wpLoading } = useSelector(workspaceProfile);
  const { loading: mcLoading } = useSelector(myChannels);
  const { loading: adLoading } = useSelector(allDms);
  const { isLoading: isLoader } = useSelector(singleWorkspace);
  const { loading: deleteLoader } = useSelector(deleteWorkspace);

  const isLoading =
    deleteLoader ||
    isLoader ||
    pLoading ||
    allLoading ||
    wpLoading ||
    mcLoading ||
    adLoading ||
    selectedLoading;

  // Close dropdown when clicked outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update loading state based on workspace data
  useEffect(() => {
    if (success && workspaceInfo) {
      const s = "Search " + workspaceInfo?.name;
      setPlaceHolder(s);
    }
  }, [success, workspaceInfo]);

   const [isFocused, setIsFocused] = useState(false);

  return (
    <>
      {isLoading ? (
        <header>
          <FullPageLoader />
        </header>
      ) : (
        <>
          <header className="bg-white text-black dark:bg-dark-800 dark:text-white border-b border-b-gray-200 dark:border-b-dark-700 md:pl-[11px] px-4 py-3.5 relative">
            <HeaderData
              handleShowWorkspace={handleShowWorkspace}
              setIsDropdownOpen={setIsDropdownOpen}
              isDropdownOpen={isDropdownOpen}
              setShowPreferencesModal={setShowPreferencesModal}
              dropdownRef={dropdownRef}
              isWorkspace={isWorkspace}
              setShowProfile={setShowProfile}
              showProfile={showProfile}
            />
            {/* Mobile search bar */}
            {!isWorkspace && (
              <div className="md:hidden flex items-center gap-2 mt-4">
                <div className="flex max-w-[715px] w-full items-center justify-between rounded-md border border-gray-300 dark:border-[#49474B] px-2 py-1.5">
                  <div className="flex items-center gap-2 w-full">
                    <Search className="size-4 text-white dark:text-gray-700" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      type="search"
                      className="placeholder:text-white text-white dark:placeholder:text-gray-700 text-[10px] leading-[100%] w-full outline-none !bg-transparent border-none"
                      placeholder={placeholder}
                      onFocus={() => setIsFocused(true)}
                      onBlur={() => setIsFocused(false)}
                    />
                  </div>
                  <FilterIcon />
                    <div className={`${isFocused && "opacity-100 transition-all duration-300"} absolute z-50 duration-300 bottom-[-2.2rem] left-1/2 -translate-x-1/2 mb-2 opacity-0`}>
                      <div className="relative px-2 py-2 text-sm text-white bg-gray-900 rounded-lg backdrop-blur-sm bg-opacity-90 border w-max border-gray-700/50 shadow-xl">
                        <div className="flex items-center space-x-2 text-xs font-bold whitespace-nowrap">
                          Coming Soon
                        </div>
                        <div className="absolute left-1/2 -top-[4.4px] -translate-x-1/2 w-2 h-2 bg-gray-900 border-r border-b border-gray-700/50 transform -rotate-[135deg]"></div>
                      </div>
                    </div>  
                </div>
              </div>
            )}
          </header>
          {/* Preferences Modal */}
          {showPreferencesModal && (
            <PreferencesModal
              setShowPreferencesModal={setShowPreferencesModal}
              theme={theme}
              toggleTheme={toggleTheme}
            />
          )}
        </>
      )}
    </>
  );
}
