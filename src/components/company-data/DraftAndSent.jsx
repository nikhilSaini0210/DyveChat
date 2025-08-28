import React from 'react';
import Home from './Home';
import { useLocation } from 'react-router-dom';

const DraftAndSent = () => {
  const location = useLocation();
  const isHuddlesPage = location.pathname === "/home/draft-and-sent";

  return (
    <div className='flex w-full h-full'>
      <div className='md:max-w-[299px] w-full h-full'>
        <Home />
      </div>
      <div
        className={`p-5 max-md:fixed top-0 w-full h-full max-md:bg-dark-600 max-md:z-[100] transition-all duration-300 z-10 ${
          isHuddlesPage ? 'max-md:right-0' : 'max-md:-right-full'
        }`}
      >
        Draft and sent
      </div>
    </div>
  );
};

export default DraftAndSent;