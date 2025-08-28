import toast from "react-hot-toast";

export const showNotification = {
  success: (message) => {
    toast.success(message, {
      duration: 3000,
      position: "top-right",
      style: {
        padding: "16px",
        borderRadius: "8px",
        background: "#4caf50",
        color: "#FFF",
      },
    });
  },
  error: (message) => {
    toast.error(message, {
      duration: 4000,
      position: "top-right",
      style: {
        padding: "16px",
        borderRadius: "8px",
        background: "#f44336",
        color: "#FFF",
      },
    });
  },
  warning: (message) => {
    toast(message, {
      duration: 4000,
      position: "top-right",
      style: {
        padding: "16px",
        borderRadius: "8px",
        background: "#ff9800",
        color: "#FFF",
      },
    });
  },
  loading: (message) => {
    return toast.loading(message, {
      position: "top-right",
      className: "dark:bg-[#1F2225] dark:text-white",
    });
  },
  info: (message) => {
    toast(message, {
      duration: 3000,
      position: "top-right",
      style: {
        background: "#2196f3",
        color: "#fff",
      },
    });
  },
};
