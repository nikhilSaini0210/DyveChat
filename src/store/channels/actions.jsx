import {
  API_ENDPOINTS,
  COOKIES_KEYS,
  LOCAL_SERVER,
  LOCAL_STORAGE_KEYS,
} from "../../service/config";
import makeRequest from "../../service/makeRequest";
import {
  fetchChannelsFailure,
  fetchChannelsStart,
  fetchChannelsSuccess,
  startArchive,
} from "./mychannelsSlice";
import {
  clearFetchMembers,
  fetchMembersFailure,
  fetchMembersStart,
  fetchMembersSuccess,
} from "./channelMembersSlice";
import axios from "axios";
import Cookies from "js-cookie";
import { navigateTo } from "../../utilis/navigationRef";
import { fetchChannelSuccess } from "./channelSlice";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem,
} from "../../utilis/localStorage";
import { showNotification } from "../../service/Notification/notificationToast";
import {
  fetchHuddleMembersFail,
  fetchHuddleMembersSuccess,
  startFetchHuddleMembers,
} from "../huddle/huddleMembersSlice";

//DONE
export const createChannel = (channelData) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "POST",
      url: `${API_ENDPOINTS.CHANNEL}/`,
      data: channelData,
    });

    if (response?.data?.success) {
      const workspaceId = response?.data?.data?.channel?.workspaceId;
      const channelId = response?.data?.data?.channel?._id;
      dispatch(getOwnChannels({ workspaceId, channelId, isNaviagte: true }));
      showNotification.success(response?.data?.message);
    }
  } catch (error) {
    const errMsg = error.response?.data?.message;
    if (
      errMsg !== "User belonging to this token no longer exists" &&
      errMsg !== "Token is no longer valid"
    ) {
      showNotification.error(errMsg || error.message);
    }
    dispatch(fetchChannelsFailure(error?.response?.data?.message));
  }
};

//DONE
export const getOwnChannels =
  ({
    workspaceId,
    channelId,
    isNaviagte = false,
    isRefresh = false,
    pathName,
  }) =>
  async (dispatch) => {
    if (isRefresh) {
      dispatch(fetchChannelsStart());
    }
    try {
      const response = await makeRequest({
        method: "GET",
        url: `${API_ENDPOINTS.MY_CAHNNEL}/${workspaceId}`,
      });

      if (response?.data?.success) {
        const channels = response?.data?.data;
        if (pathName && channels) {
          const cwIds = await getLocalStorageItem(
            LOCAL_STORAGE_KEYS.CHANNEL_IDS
          );
          const channel = channels.find((c) => c._id === cwIds?.channelId);
          if (channel) {
            dispatch(fetchChannelSuccess(channel));
            navigateTo(`/home/channel/${channel?.name}`, {
              cwIds,
            });
          }
        }
        if (channelId && channels) {
          const channel = channels.find((c) => c._id === channelId);
          if (channel) {
            dispatch(fetchChannelSuccess(channel));
            if (isNaviagte) {
              await removeLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS);
              const cwIds = { channelId, workspaceId };
              await setLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS, cwIds);
              navigateTo(`/home/channel/${channel?.name}`, {
                cwIds,
              });
            }
          }
        }
        if (isNaviagte && !channelId) {
          const channel = channels?.[0];
          if (channel) {
            await removeLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS);
            dispatch(fetchChannelSuccess(channel));
            const cwIds = {
              channelId: channel?._id,
              workspaceId: channel?.workspaceId,
            };
            await setLocalStorageItem(LOCAL_STORAGE_KEYS.CHANNEL_IDS, cwIds);
            navigateTo(`/home/channel/${channel?.name}`, {
              cwIds,
            });
          } else {
            navigateTo("/home");
          }
        }
        if (channels && channels?.length === 0) {
          navigateTo("/home");
        }
        dispatch(fetchChannelsSuccess(channels));
      }
    } catch (error) {
      const errMsg = error.response?.data?.message;
      if (
        errMsg !== "User belonging to this token no longer exists" &&
        errMsg !== "Token is no longer valid"
      ) {
        showNotification.error(errMsg || error.message);
      }
      dispatch(fetchChannelsFailure(error?.response?.data?.message));
    }
  };

export const updateChannel = (updatedData, channelId) => async (dispatch) => {
  try {
    // const updatedData = {
    //     name: 'test',
    //     description: 'this is description',
    //     type: "public",
    //     topic: 'This is topic',
    //     isArchived: true
    // }

    const response = await makeRequest({
      method: "PATCH",
      url: `${API_ENDPOINTS.CHANNEL}/${channelId}`,
      data: updatedData,
    });

    if (response?.data?.success) {
      dispatch(
        getOwnChannels({ workspaceId: updatedData?.workspaceId, channelId })
      );
      showNotification.success(
        response?.data?.message ?? "update channel successfully"
      );
    }
  } catch (error) {
    const errMsg = error.response?.data?.message;
    if (
      errMsg !== "User belonging to this token no longer exists" &&
      errMsg !== "Token is no longer valid"
    ) {
      showNotification.error(errMsg || error.message);
    }
    dispatch(
      fetchChannelsFailure(
        error?.response?.data?.message ?? "Error update channel"
      )
    );
  }
};

// No needd
// export const getChannelById = (channelId) => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: `${API_ENDPOINTS.CHANNEL}/${channelId}`,
//     });

//     if (response?.data?.success) {
//       console.log("Get Channel  successfully:", response?.data);
//     }
//   } catch (error) {
//     console.log("Error to get  channel:", error?.response?.data?.message);
//   }
// };

// // No need
// export const getChannelsByWorkspaceId = (workspaceId) => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.WORKSPACE}/${workspaceId}`,
//     });

//     if (response?.data?.success) {
//       const channels = response?.data?.data;
//       console.log("channels", channels);
//     }
//   } catch (error) {
//     toast.error(error?.response?.data?.message || "Failed to get channels");
//   }
// };

// // No need
// export const getAllChannels = () => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: API_ENDPOINTS.CHANNEL,
//     });

//     if (response?.data?.success) {
//       const channels = response?.data?.data;
//       console.log("channels", channels);
//     }
//   } catch (error) {
//     console.log("Failed to get all channels", error?.response?.data?.message);
//   }
// };

// No need
// export const getChannelsByUserId = (userId) => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.USER}/${userId}`,
//     });

//     if (response?.data?.success) {
//       console.log("Get Channel  successfully:", response?.data);
//     }
//   } catch (error) {
//     console.log("Error to get  channel:", error?.response?.data?.message);
//   }
// };

// // No need
// export const getChannelsByType = (type) => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.TYPE}/${type}`,
//     });

//     if (response?.data?.success) {
//       console.log("Get Channel  successfully:", response?.data);
//     }
//   } catch (error) {
//     console.log("Error to get  channel:", error?.response?.data?.message);
//   }
// };

// // No need
// export const getChannelsByName = (name) => async (dispatch) => {
//   try {
//     const response = await makeRequest({
//       method: "GET",
//       url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.NAME}/${name}`,
//     });

//     if (response?.data?.success) {
//       console.log("Get Channel  successfully:", response?.data);
//     }
//   } catch (error) {
//     console.log("Error to get  channel:", error?.response?.data?.message);
//   }
// };

//DONE
export const deleteChannel = (data) => async (dispatch) => {
  try {
    const token = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);
    const response = await axios.request({
      method: "DELETE",
      url: `${LOCAL_SERVER}${API_ENDPOINTS.CHANNEL}/${data?.channelId}`, // URL
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      data: {
        workspaceId: data?.workspaceId,
      },
    });

    if (response?.data?.success) {
      dispatch(getOwnChannels({ workspaceId: data?.workspaceId }));
      showNotification.success(
        response?.data?.message || "Delete Channel successfully"
      );
      navigateTo("/home");
    }
  } catch (error) {
    showNotification.error(
      error?.response?.data?.message || "Error deleting channel"
    );
  }
};

//DONE
export const archiveChannel = (data) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "PATCH",
      url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.ARCHIVE}/${data?.channelId}`,
      data: {
        workspaceId: data?.workspaceId,
      },
    });

    if (response?.data?.success) {
      dispatch(startArchive(false));
      dispatch(getOwnChannels({ workspaceId: data?.workspaceId }));
      showNotification.success("Archive Channel  successfully");
      if (data?.isNaviagte) {
        navigateTo("/home");
      }
    }
  } catch (error) {
    showNotification.error(
      error?.response?.data?.message || "Error to archive  channel"
    );
  }
};

export const unArchiveChannel = (data) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "PATCH",
      url: `${API_ENDPOINTS.CHANNEL}${API_ENDPOINTS.UNARCHIVE}/${data?.channelId}`,
      data: {
        workspaceId: data?.workspaceId,
      },
    });

    if (response?.data?.success) {
      dispatch(startArchive(false));
      dispatch(getOwnChannels({ workspaceId: data?.workspaceId }));
      showNotification.success("Unarchive Channel successfully");
      if (data?.isNaviagte) {
        navigateTo("/home");
      }
    }
  } catch (error) {
    showNotification.error(
      error?.response?.data?.message || "Error to unarchive channel"
    );
  }
};

export const fetchAllChannelMembers =
  (channelId, isClear) => async (dispatch) => {
    dispatch(fetchMembersStart());
    try {
      const response = await makeRequest({
        method: "GET",
        url: `${API_ENDPOINTS.GET_ALL_CHANNEL_MEMBERS}/${channelId}`,
      });

      if (response?.data?.success) {
        dispatch(fetchMembersSuccess(response?.data?.data));
        if (isClear) {
          dispatch(clearFetchMembers());
        }
      }
    } catch (error) {
      showNotification.error(
        error?.response?.data?.message || "Error fetching channel members"
      );
      dispatch(
        fetchMembersFailure(
          error?.response?.data?.message || "Error fetching channel members"
        )
      );
    }
  };

//DONE
export const addMemberInChannel = (data, channelId) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "POST",
      url: `/channel/members/${channelId}`,
      data: data,
    });

    if (response?.data?.success) {
      dispatch(fetchAllChannelMembers(channelId));
      showNotification.success(response?.data?.message);
    }
  } catch (error) {
    showNotification.error(
      error?.response?.data?.message || "Error add member in channel"
    );
    dispatch(
      fetchMembersFailure(
        error?.response?.data?.message || "Error add member in channel"
      )
    );
  }
};

export const leaveChannel =
  (workspaceId, channelId, isNaviagte) => async (dispatch) => {
    try {
      const response = await makeRequest({
        method: "POST",
        url: `/channel/leave/${channelId}`,
        data: { workspaceId },
      });

      if (response?.data?.success) {
        dispatch(fetchAllChannelMembers(channelId));
        dispatch(
          getOwnChannels({ workspaceId: workspaceId, isNaviagte: isNaviagte })
        );
        showNotification.success(response?.data?.message);
      }
    } catch (error) {
      showNotification.error(
        error?.response?.data?.message || "Error to leave a channel"
      );
      dispatch(
        fetchMembersFailure(
          error?.response?.data?.message || "Error to leave a channel"
        )
      );
    }
  };

export const removeFromChannelt =
  ({ workspaceId, channelId, userId }) =>
  async (dispatch) => {
    try {
      const response = await makeRequest({
        method: "POST",
        url: `/channel/members/${channelId}/${userId}`,
        data: { workspaceId },
      });

      if (response?.data?.success) {
        dispatch(fetchAllChannelMembers(channelId));
        showNotification.success(response?.data?.message);
      }
    } catch (error) {
      showNotification.error(
        error?.response?.data?.message || "Error to remove from channel"
      );
      dispatch(
        fetchMembersFailure(
          error?.response?.data?.message || "Error to remove from channel"
        )
      );
    }
  };

export const fetchAllHuddleChannelMembers = async (channelId) => {
  try {
    const response = await makeRequest({
      method: "GET",
      url: `${API_ENDPOINTS.GET_ALL_CHANNEL_MEMBERS}/${channelId}`,
    });

    if (
      response?.data?.success &&
      Array.isArray(response?.data?.data?.members)
    ) {
      return {
        success: true,
        data: response.data.data.members,
      };
    } else {
      return {
        success: false,
        data: [],
        error: response?.data?.message || "Failed to fetch members",
      };
    }
  } catch (error) {
    console.error("fetchAllHuddleChannelMembers error:", error);
    return {
      success: false,
      data: [],
      error: error?.message || "Request failed",
    };
  }
};
