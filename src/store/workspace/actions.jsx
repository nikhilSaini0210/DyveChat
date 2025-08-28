import {
  API_ENDPOINTS,
  COOKIES_KEYS,
  LOCAL_SERVER,
  LOCAL_STORAGE_KEYS,
} from "../../service/config";
import makeRequest from "../../service/makeRequest";
import Cookies from "js-cookie";
import axios from "axios";
import { setError, setLoading, setWorkspaces } from "./slice";
import {
  setIsLoading,
  setWorkspace,
  setError as createdError,
} from "./createdSlice";
import {
  setWorkspace as setSingleWorkspace,
  setError as singleError,
  setIsLoading as singleLoading,
} from "./singleWorkSpaceSlice";
import {
  getLocalStorageItem,
  removeLocalStorageItem,
  setLocalStorageItem,
} from "../../utilis/localStorage";
import {
  clearSelectedWorkspace,
  setSelectedWorkspace,
} from "./selectedWorkspaceSlice";
import {
  setMessage,
  setError as deleteError,
  setLoading as deleteLoading,
} from "./deleteSlice";
import {
  setMessage as updateMessage,
  setLoading as updateLoading,
  setError as updateError,
} from "./updateSlice";
import {
  setPendingInvites,
  setPendingInvitesError,
  setPendingInvitesLoading,
} from "./pendingInvitesSlice";
import { completeGetStarted } from "../auth/onboardingSlice";
import { navigateTo } from "../../utilis/navigationRef";
import {
  copyInviteStart,
  sendInviteFailure,
  sendInviteStart,
  sendInviteSuccess,
} from "./sendInviteSlice";
import {
  // removeWorkspaceMember,
  setWorkspaceMembersError,
  setWorkspaceMembersSuccess,
  startWorkspaceMembers,
  successWorkspaceMemberRemoved,
} from "./workspaceMembersSlice";
import { fetchAllDms } from "../messages/actions";
import { showNotification } from "../../service/Notification/notificationToast";

// logo part remaining
export const createWorkspace = (workspaceData, file) => async (dispatch) => {
  dispatch(setIsLoading());
  try {
    const formData = new FormData();

    if (workspaceData?.description) {
      formData.append("name", workspaceData?.description);
    }
    if (workspaceData?.name) {
      formData.append("description", workspaceData?.name);
    }
    if (workspaceData?.allowPublicInvites) {
      formData.append("allowPublicInvites", true);
    }

    if (file) {
      //   formData.append("logo", file);
    }

    // console.log("FormData:", [...formData.entries()]); // Log the FormData content

    const response = await makeRequest({
      method: "POST",
      url: API_ENDPOINTS.WORKSPACE,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    if (response?.data?.success) {
      const workspace = response?.data?.data;
      dispatch(setWorkspace(workspace));
      dispatch(completeGetStarted());
      showNotification.success("Workspace created successfully");
      dispatch(clearSelectedWorkspace());
      const existingWorkspace = await getLocalStorageItem(
        LOCAL_STORAGE_KEYS.WORKSPACE_INFO
      );
      if (existingWorkspace) {
        await removeLocalStorageItem(LOCAL_STORAGE_KEYS.WORKSPACE_INFO);
      }
      dispatch(getWorkspaces(true));
      navigateTo("/workspace-space-verify-email");
    }
  } catch (error) {
    dispatch(
      createdError(
        error.response?.data?.message || "Failed to create workspace"
      )
    );
    showNotification.error(
      error.response?.data?.message || "Failed to create workspace"
    );
    if (
      error.response?.data?.message ===
      "Workspace with similar name already exists"
    ) {
      navigateTo("/get-started");
    }
  }
};

export const getWorkspaces = (isSelected, workspaceId) => async (dispatch) => {
  dispatch(setLoading());
  try {
    const response = await makeRequest({
      method: "GET",
      url: `${API_ENDPOINTS.WORKSPACE}/`,
    });

    if (response?.data?.success) {
      const workspaces = response?.data?.data;
      dispatch(setWorkspaces(workspaces));
      if (workspaces?.workspaces?.length > 0 && isSelected) {
        if (workspaceId) {
          await removeLocalStorageItem(LOCAL_STORAGE_KEYS.WORKSPACE_INFO);
          const initialWorkSpace = workspaces?.workspaces?.find(
            (w) => w._id === workspaceId
          );
          setLocalStorageItem(
            LOCAL_STORAGE_KEYS.WORKSPACE_INFO,
            initialWorkSpace
          );
          dispatch(setSelectedWorkspace(initialWorkSpace));
        } else {
          const existingWorkspace = await getLocalStorageItem(
            LOCAL_STORAGE_KEYS.WORKSPACE_INFO
          );
          if (existingWorkspace) {
            dispatch(setSelectedWorkspace(existingWorkspace));
          } else {
            await removeLocalStorageItem(LOCAL_STORAGE_KEYS.WORKSPACE_INFO);
            const firstWorkspace = workspaces?.workspaces?.[0];
            setLocalStorageItem(
              LOCAL_STORAGE_KEYS.WORKSPACE_INFO,
              firstWorkspace
            );
            dispatch(setSelectedWorkspace(firstWorkspace));
          }
        }
      }
    }
  } catch (error) {
    dispatch(
      setError(error.response?.data?.message || "Failed to fetch workspaces")
    );
    showNotification.error(
      error.response?.data?.message || "Failed to fetch workspaces"
    );
  }
};

export const getSingleWorkSpace = (data) => async (dispatch) => {
  dispatch(singleLoading());
  try {
    const response = await makeRequest({
      method: "GET",
      url: `${API_ENDPOINTS.WORKSPACE}/${data?.slug}/`,
    });

    if (response?.data?.success) {
      const workspace = response?.data?.data;
      dispatch(setSingleWorkspace(workspace));
      if (data?.isSelected) {
        dispatch(clearSelectedWorkspace());
        const existingWorkspace = await getLocalStorageItem(
          LOCAL_STORAGE_KEYS.WORKSPACE_INFO
        );
        if (existingWorkspace) {
          await removeLocalStorageItem(LOCAL_STORAGE_KEYS.WORKSPACE_INFO);
        }
        setLocalStorageItem(
          LOCAL_STORAGE_KEYS.WORKSPACE_INFO,
          workspace?.workspace
        );
        dispatch(setSelectedWorkspace(workspace?.workspace));
      }

      if (data?.isNavigate) {
        navigateTo("/home");
      }
    }
  } catch (error) {
    dispatch(
      singleError(error.response?.data?.message || "Failed to fetch workspace")
    );
    showNotification.error(
      error.response?.data?.message || "Failed to fetch workspace"
    );
  }
};

export const deleteWorkSpace = (slug) => async (dispatch) => {
  dispatch(deleteLoading());
  try {
    const token = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);
    const response = await axios.delete(
      `${LOCAL_SERVER}${API_ENDPOINTS.WORKSPACE}/${slug}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      }
    );
    if (response?.data?.success) {
      dispatch(setMessage(response?.data?.message));
      dispatch(clearSelectedWorkspace());
      const existingWorkspace = await getLocalStorageItem(
        LOCAL_STORAGE_KEYS.WORKSPACE_INFO
      );
      if (existingWorkspace) {
        await removeLocalStorageItem(LOCAL_STORAGE_KEYS.WORKSPACE_INFO);
      }
      dispatch(getWorkspaces(true));
      showNotification.success("Workspace deleted successfully");
    }
  } catch (error) {
    dispatch(
      deleteError(error.response?.data?.message || "Failed to delete workspace")
    );
    showNotification.error(
      error.response?.data?.message || "Failed to delete workspace"
    );
  }
};

export const updateWorkspace = (updateData) => async (dispatch) => {
  dispatch(updateLoading());
  try {
    const response = await makeRequest({
      method: "PATCH",
      url: `${API_ENDPOINTS.WORKSPACE}/${updateData?.slug}`,
      data: updateData?.data,
    });
    if (response?.data?.success) {
      dispatch(updateMessage(response?.data?.message));
      dispatch(
        getSingleWorkSpace({ slug: updateData?.slug, isSelected: true })
      );
      dispatch(getWorkspaces(false));
      showNotification.success("Workspace updated successfully");
    }
  } catch (error) {
    dispatch(
      updateError(error.response?.data?.message || "Failed to update workspace")
    );
    showNotification.error(
      error.response?.data?.message || "Failed to update workspace"
    );
  }
};

// onHold remaining logo update
export const updateWorkspaceLogo = (updateData) => async (dispatch) => {
  // dispatch(updateLoading());
  try {
    const formData = new FormData();
    formData.append("logo", updateData?.file);

    const response = await makeRequest({
      method: "PATCH",
      url: `${API_ENDPOINTS.WORKSPACE}/${updateData?.slug}/logo`,
      data: formData,
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    if (response?.data?.success) {
      console.log("Response:", response?.data); // Log the response
      // dispatch(updateMessage(response?.data?.message));
      // dispatch(getSingleWorkSpace({ slug: updateData?.slug, isSelected: true }));
      // dispatch(getWorkspaces(false));
      // toast.success("Workspace logo updated successfully");
    }
  } catch (error) {
    // dispatch(updateError(error.response?.data?.message || "Failed to update workspace logo"));
    showNotification.error(
      error.response?.data?.message || "Failed to update workspace logo"
    );
  }
};

export const getPendingInvites = () => async (dispatch) => {
  dispatch(setPendingInvitesLoading());
  try {
    const response = await makeRequest({
      method: "GET",
      url: `${API_ENDPOINTS.PENDING_INVITES}/`,
    });

    if (response?.data?.success) {
      const penInvites = response?.data?.data;
      dispatch(setPendingInvites(penInvites));
    }
  } catch (error) {
    dispatch(
      setPendingInvitesError(
        error.response?.data?.message || "Failed to get pending invites"
      )
    );
    showNotification.error(
      error.response?.data?.message || "Failed to get pending invites"
    );
  }
};

export const sendInvite = (workspaceId, data, isCopy) => async (dispatch) => {
  if (isCopy) {
    dispatch(copyInviteStart());
  } else {
    dispatch(sendInviteStart());
  }

  try {
    const response = await makeRequest({
      method: "POST",
      url: `${API_ENDPOINTS.SEND_INVITE}/${workspaceId}`,
      data: data,
    });
    if (response?.data?.success) {
      const inviteData = response?.data?.data;
      if (isCopy) {
        await navigator.clipboard.writeText(inviteData?.inviteLink);
        showNotification.success("Invite link copied to clipboard!");
      } else {
        showNotification.success(response?.data?.message);
      }
      dispatch(sendInviteSuccess());
    }
  } catch (error) {
    showNotification.error(
      error.response?.data?.message || "Failed to send invite"
    );
    dispatch(
      sendInviteFailure(
        error.response?.data?.message || "Failed to send invite"
      )
    );
  }
};

export const onJoinInvited = async (invitedToken, slug) => {
  try {
    const response = await makeRequest({
      method: "POST",
      url: `/workspace/${slug}/accept-public-invite`,
      data: invitedToken,
    });

    if (response?.data?.success) {
      const workspaceId = response?.data?.data?.workspaceId;
      navigateTo("/home", { workspaceId });
      // toast.success(response?.data?.meaasge);
      return { success: true };
    }
  } catch (error) {
    showNotification.error(
      error?.response?.data?.message ?? "Failed to join workspace"
    );
    if (
      error?.response?.data?.message ===
      "You're already a member of this workspace"
    ) {
      await removeLocalStorageItem(COOKIES_KEYS.ACCEPT_INVITE);
      navigateTo("/get-started");
    }
    return { success: false };
  }
};

//Working on IT
export const fetchAllMembersInWorkspace =
  ({ workspaceId, isRefresh = true }) =>
  async (dispatch) => {
    if (isRefresh) {
      dispatch(startWorkspaceMembers());
    }
    try {
      const response = await makeRequest({
        method: "GET",
        url: `/workspace/${workspaceId}/members/`,
      });

      if (response?.data?.success) {
        dispatch(setWorkspaceMembersSuccess(response?.data?.data));
      }
    } catch (error) {
      // toast.error(error?.response?.data?.message);
      dispatch(setWorkspaceMembersError(error?.response?.data?.message));
    }
  };

// Not used
export const removeMemberFromWorkspace =
  ({ workspaceId, userId }) =>
  async (dispatch) => {
    // dispatch(startWorkspaceMembers());
    try {
      const token = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);
      const response = await axios.delete(
        `${LOCAL_SERVER}/workspace/${workspaceId}/members/${userId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (response?.data?.success) {
        dispatch(fetchAllMembersInWorkspace({ workspaceId }));
        const dmsData = {
          workspaceId: workspaceId,
        };
        dispatch(fetchAllDms(dmsData, false));
        showNotification.success(
          response?.data?.message || "Member removed succcessfully."
        );
        dispatch(successWorkspaceMemberRemoved());
      }
    } catch (error) {
      showNotification.error(error?.response?.data?.message);
      dispatch(setWorkspaceMembersError(error?.response?.data?.message));
    }
  };

// export const getAllWorkspaceMember =  (data) = async (dispatch) => {
//     try {
//       const response = await makeRequest({
//         method: "GET",
//         url: `/workspace/${data?.workspaceId}/members`
//       })
//      if (response?.data?.success) {
//       dispatch(fetchAllMembersInWorkspace(workspaceId));
//       console.log(response?.data?.data);
//     }
//     } catch (error) {
//          toast.error(error?.response?.data?.message);
//     }
// }
