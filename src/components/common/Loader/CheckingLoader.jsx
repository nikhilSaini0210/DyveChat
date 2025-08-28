import React from 'react';

const CheckingLoader = () => {
    return (
        <div className="flex items-center justify-center">
            <div className="animate-spin rounded-full h-5 w-5 border-t-4 border-blue-500 border-solid border-opacity-60"></div>
            <div className="ml-4">
                <p className="text-sm text-gray-700">Checking your code...</p>
            </div>
        </div>
    )
};


export default CheckingLoader;