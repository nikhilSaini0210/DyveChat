// AdminTools.jsx
import React from 'react';
import { ChevronRight } from 'lucide-react';

const AdminTools = ({ 
  isOpen, 
  onClose, 
  onTabClick, // New prop to handle tab opening
  logo, 
  workspaceName = "justgetleads" 
}) => {
  if (!isOpen) return null;
  
  // Default logo if none provided
  const displayLogo = logo || "https://a.slack-edge.com/cebaa/img/ico/favicon-32.v1534515246.png";
  
  // Handle tab click and close the admin tools
  const handleTabClick = (tabName) => {
    if (onTabClick) {
      onTabClick(tabName);
    }
    if (onClose) {
      onClose();
    }
  };
  
  return (
    <div className="absolute md:left-11 bottom-14 right-0 md:-right-19 dark:bg-[#1a1d21] bg-white md:-top-12 w-[300px] h-[167px] shadow-lg rounded-md overflow-hidden border z-50">
      {/* Header with workspace logo */}
      <div className="dark:bg-[#1a1d21] text-dark-900 bg-white dark:text-white p-4 border-b border-gray-700 flex items-center">
        <div className="flex-shrink-0 w-6 h-6 rounded overflow-hidden mr-3">
          <img 
            src={displayLogo} 
            alt="Workspace Logo" 
            className="w-full h-full object-cover"
          />
        </div>
        <h2 className="text-md font-bold text-nowrap overflow-hidden text-ellieps">{workspaceName} Admin Tools</h2>
      </div>
      
      {/* Menu Items */}
      <div className="dark:bg-[#1a1d21] dark:text-white bg-white text-dark-900">
        {/* Status Settings - Opens Statuses tab */}
        <div 
          className="w-full text-left py-1.5 sm:py-2 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer group text-sm flex items-center gap-2" 
          onClick={() => handleTabClick('Statuses')}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gray-400 group-hover:text-white">
            <path 
              d="M17.5 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0z" 
              stroke="currentColor" 
              strokeWidth="1.5"
            />
            <path 
              d="M11.683 7.201a2.993 2.993 0 0 0-4.326.212.752.752 0 0 0 1.081 1.043 1.5 1.5 0 1 1 2.161 2.083.759.759 0 0 0-.026 1.064.75.75 0 0 0 1.09.007 3 3 0 0 0 .02-4.41zM10 14a1 1 0 1 0 0-2 1 1 0 0 0 0 2z" 
              fill="currentColor"
              className='group-hover:!fill-white'
            />
          </svg>
          <span className='text-xs'>Status Settings</span>
        </div>
        
        {/* Edit Workspace - Opens Workspace Icon tab */}
        <div 
          className="w-full text-left py-1.5 sm:py-2 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer group text-sm flex justify-between"
          onClick={() => handleTabClick('Workspace Icon')}
        >
          <div className="flex items-center gap-3">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gray-400">
              <path
                d="M4.5 15.5v-11a1 1 0 0 1 1-1h7l3 3v9a1 1 0 0 1-1 1h-9a1 1 0 0 1-1-1z"
                stroke="currentColor"
                className='group-hover:!stroke-white'
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M12.5 3.5v3h3"
                className='group-hover:!stroke-white'
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className='text-xs'>Edit Workspace</span>
          </div>
          <ChevronRight size={18} className="text-gray-400 group-hover:text-white" />
        </div>
        
        {/* Workspace Members - Opens Members tab */}
        <div 
          className="w-full text-left py-1.5 sm:py-2 px-4 hover:bg-[#1264a3] hover:text-white duration-300 cursor-pointer group text-sm flex justify-between"
          onClick={() => handleTabClick('Members')}
        >
          <div className="flex items-center gap-3">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-gray-400">
              <path
                d="M13 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
                stroke="currentColor"
                className='group-hover:!stroke-white'
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M5.338 15.338a7.5 7.5 0 0 1 9.324 0"
                stroke="currentColor"
                className='group-hover:!stroke-white'
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className='text-xs'>Workspace Members</span>
          </div>
          <ChevronRight size={18} className="text-gray-400 group-hover:text-white" />
        </div>
      </div>
    </div>
  );
};

export default AdminTools;