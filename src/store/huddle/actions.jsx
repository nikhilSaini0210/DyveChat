import makeRequest from "../../service/makeRequest";
import { showNotification } from "../../service/Notification/notificationToast";

export const startHuddle = async ({ workspaceId, channelId }) => {
  try {
    const response = await makeRequest({
      method: "POST",
      url: "/huddle/start",
      data: {
        workspaceId,
        channelId,
      },
    });
    if (response?.data?.success) {
      return response?.data;
    }
  } catch (error) {
    console.log(error);
    showNotification.error("Error to start huddle");
    return null;
  }
};
