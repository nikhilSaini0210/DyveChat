import { showNotification } from "./notificationToast";
import NOTIFICATION_ICON from "../../assets/images/png/page-logo.png";
const NOTIFICATION_TIMEOUT = 5000;
const ICON_SIZE = {
  width: 64,
  height: 64,
  borderRadius: 12,
};

// const openNotificationSettings = () => {
//   if (navigator.userAgent.includes("Chrome")) {
//     window.open("chrome://settings/content/notifications");
//   } else if (navigator.userAgent.includes("Firefox")) {
//     window.open("about:preferences#privacy");
//   } else {
//     window.open("chrome://settings");
//   }
// };

const checkNotificationSupport = () => {
  // Check if notifications are supported
  if (!("Notification" in window)) {
    showNotification.warning(
      "This browser does not support desktop notifications"
    );
    return false;
  }

  // Check service worker support
  if (!("serviceWorker" in navigator)) {
    showNotification.warning(
      "Service Workers are not supported in this browser"
    );
    return false;
  }

  return true;
};

// const checkNotificationPermission = async () => {
//   if (!("Notification" in window)) {
//     showNotification.warning(
//       "This browser does not support desktop notification"
//     );
//     return false;
//   }

//   if (Notification.permission === "granted") {
//     return true;
//   }

//   if (Notification.permission === "denied") {
//     showNotification.warning(
//       "Notifications are blocked. Please enable them in your browser settings."
//     );
//     return false;
//   }

//   try {
//     const permission = await Notification.requestPermission();
//     return permission === "granted";
//   } catch (error) {
//     console.error("Error requesting notification permission:", error);
//     return false;
//   }
// };

const resizeAndStyleIcon = async (logo) => {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    canvas.width = ICON_SIZE.width;
    canvas.height = ICON_SIZE.height;

    // Create circular clipping path for border radius
    ctx.beginPath();
    ctx.moveTo(ICON_SIZE.borderRadius, 0);
    ctx.lineTo(canvas.width - ICON_SIZE.borderRadius, 0);
    ctx.quadraticCurveTo(canvas.width, 0, canvas.width, ICON_SIZE.borderRadius);
    ctx.lineTo(canvas.width, canvas.height - ICON_SIZE.borderRadius);
    ctx.quadraticCurveTo(
      canvas.width,
      canvas.height,
      canvas.width - ICON_SIZE.borderRadius,
      canvas.height
    );
    ctx.lineTo(ICON_SIZE.borderRadius, canvas.height);
    ctx.quadraticCurveTo(
      0,
      canvas.height,
      0,
      canvas.height - ICON_SIZE.borderRadius
    );
    ctx.lineTo(0, ICON_SIZE.borderRadius);
    ctx.quadraticCurveTo(0, 0, ICON_SIZE.borderRadius, 0);
    ctx.closePath();
    ctx.clip();

    const img = new Image();
    img.crossOrigin = "anonymous"; // Handle CORS if needed

    img.onload = () => {
      ctx.drawImage(img, 0, 0, ICON_SIZE.width, ICON_SIZE.height);
      resolve(canvas.toDataURL("image/png"));
    };

    img.onerror = (error) => {
      reject(new Error("Failed to load and style icon", error));
    };

    img.src = logo;
  });
};

export const notificationService = {
  requestPermission: async () => {
    if (!checkNotificationSupport()) {
      return false;
    }

    try {
      // Register service worker first
      await navigator.serviceWorker.register("/notification-sw.js");

      const permission = await Notification.requestPermission();
      return permission === "granted";
    } catch (error) {
      console.error("Failed to register notification service:", error);
      return false;
    }
  },

  pushNotification: async ({ title, body, onClick, logo = undefined }) => {
    if (!checkNotificationSupport()) return;
    // const hasPermission = await checkNotificationPermission();
    // if (hasPermission) {
    //   try {
    //     let resizedIcon;
    //     if (logo !== undefined) {
    //       try {
    //         resizedIcon = await resizeAndStyleIcon(logo);
    //       } catch (error) {
    //         console.error("Error styling icon:", error);
    //         resizedIcon = logo;
    //       }
    //     } else {
    //       resizedIcon = await new Promise((resolve, reject) => {
    //         const canvas = document.createElement("canvas");
    //         const ctx = canvas.getContext("2d");
    //         const img = new Image();

    //         img.onload = () => {
    //           canvas.width = ICON_SIZE.width;
    //           canvas.height = ICON_SIZE.height;
    //           ctx.drawImage(img, 0, 0, ICON_SIZE.width, ICON_SIZE.height);
    //           resolve(canvas.toDataURL("image/png"));
    //         };

    //         img.onerror = () => {
    //           reject(new Error("Failed to load notification icon"));
    //         };

    //         img.src = NOTIFICATION_ICON;
    //       });
    //     }

    //     const notification = new Notification(title, {
    //       body,
    //       icon: resizedIcon,
    //       tag: "dyve-chat-notification",
    //       requireInteraction: true,
    //       silent: false,
    //       vibrate: [200, 100, 200],
    //       renotify: true,
    //       badge: resizedIcon,
    //     });

    //     if (onClick) {
    //       notification.onclick = (event) => {
    //         event.preventDefault();
    //         notification.close();
    //         window.focus();
    //         onClick();
    //       };
    //     }

    //     setTimeout(() => {
    //       notification.close();
    //     }, NOTIFICATION_TIMEOUT);

    //     return notification;
    //   } catch (error) {
    //     console.error("Error creating notification:", error);
    //     // Fallback to toast notification
    //     showNotification.info(`${title}: ${body}`);
    //   }
    // }

    try {
      let resizedIcon;
      if (logo !== undefined) {
        try {
          resizedIcon = await resizeAndStyleIcon(logo);
        } catch (error) {
          console.error("Error styling icon:", error);
          resizedIcon = logo;
        }
      } else {
        resizedIcon = await new Promise((resolve, reject) => {
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          const img = new Image();

          img.onload = () => {
            canvas.width = ICON_SIZE.width;
            canvas.height = ICON_SIZE.height;
            ctx.drawImage(img, 0, 0, ICON_SIZE.width, ICON_SIZE.height);
            resolve(canvas.toDataURL("image/png"));
          };

          img.onerror = () => {
            reject(new Error("Failed to load notification icon"));
          };

          img.src = NOTIFICATION_ICON;
        });
      }

      navigator.serviceWorker.ready.then((reg) => {
        reg.showNotification(title, {
          body,
          icon: resizedIcon,
          badge: resizedIcon,
          requireInteraction: false,
          silent: false,
          vibrate: [200, 100, 200],
          tag: "DYVE-CHAT-" + Date.now(),
          actions: [
            {
              action: "open",
              title: "Open Message",
            },
          ],
        });
      });
    } catch (error) {
      console.error("Push notification failed:", error);
      try {
        new Notification(title, { body, icon: NOTIFICATION_ICON });
      } catch (e) {
        console.log(e);
        // If even this fails, show a toast as a last resort
        showNotification.info(`${title}: ${body}`);
      }
    }
  },

  // requestPermission: async () => {
  //   return await checkNotificationPermission();
  // },
};
