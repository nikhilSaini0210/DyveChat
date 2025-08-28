import { useEffect, useState } from "react";
import { Bell } from "lucide-react";

const NotificationPermission = ({ onCancel }) => {
  const [permissionState, setPermissionState] = useState(
    "Notification" in window ? Notification.permission : "default"
  );
  const [isLoading, setIsLoading] = useState(false);

  // Mock notification service for demo
  const notificationService = {
    requestPermission: async () => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return Math.random() > 0.3;
    }
  };

  const showNotification = {
    success: (msg) => console.log("Success:", msg),
    warning: (msg) => console.log("Warning:", msg)
  };

  const handleRequestPermission = async () => {
    setIsLoading(true);
    try {
      const result = await notificationService.requestPermission();
      if (result) {
        showNotification.success("Notifications enabled successfully!");
      } else {
        showNotification.warning("Notifications were denied.");
      }
    } catch (error) {
      console.error("Error requesting notification permission:", error);
    } finally {
      setIsLoading(false);
      onCancel();
    }
  };

  useEffect(() => {
    if (!("Notification" in window)) {
      showNotification.warning("This browser does not support notifications");
      onCancel();
      return;
    }

    navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) {
        console.log("Service Worker not registered yet");
      }
    });

    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "notifications" }).then((status) => {
        status.onchange = () => {
          setPermissionState(Notification.permission);
        };
      });
    }
  }, [onCancel]);

  useEffect(() => {
    const checkPermission = () => {
      const currentPermission = Notification.permission;
      setPermissionState(currentPermission);
    };

    checkPermission();

    if ("permissions" in navigator) {
      navigator.permissions
        .query({ name: "notifications" })
        .then((permissionStatus) => {
          permissionStatus.onchange = () => {
            checkPermission();
            if (Notification.permission === "denied") {
              showNotification.warning(
                "Notifications are blocked. Please enable them in your browser settings."
              );
            }
          };
        });
    }
  }, []);

  useEffect(() => {
    if (permissionState === "granted") {
      onCancel();
    }
  }, [permissionState, onCancel]);

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-50 p-4">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-gray-200 dark:border-gray-700 w-full max-w-sm p-6">
        
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto mb-4">
            <Bell className="w-6 h-6 text-white" />
          </div>
          
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Enable Notifications
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm">
            Stay updated with new messages and mentions
          </p>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleRequestPermission}
            disabled={isLoading}
            className="w-full py-3 px-4 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? "Enabling..." : "Allow Notifications"}
          </button>
          
          <button
            onClick={onCancel}
            className="w-full py-3 px-4 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 font-medium rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Not now
          </button>
        </div>
      </div>
    </div>
  );
};

export default NotificationPermission;