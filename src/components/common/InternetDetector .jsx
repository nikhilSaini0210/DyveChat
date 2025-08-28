import { useEffect, useState } from "react";

const InternetDetector = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  const refreshPage = () => {
    window.location.reload();
  };

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      refreshPage(); // auto refresh when back online
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
      <div className="bg-white p-6 rounded-2xl shadow-xl text-center max-w-sm w-full">
        <h2 className="text-xl font-bold text-red-600 mb-4">
          No Internet Connection
        </h2>
        <p className="mb-6 text-gray-700">
          You are offline. Please check your internet connection.
        </p>
        <button
          onClick={refreshPage}
          className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-md transition"
        >
          Try Again
        </button>
      </div>
    </div>
  );
};

export default InternetDetector;
