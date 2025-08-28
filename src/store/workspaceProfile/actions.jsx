import makeRequest from "../../service/makeRequest";
import {
  fetchProfileFailure,
  fetchProfileStart,
  fetchProfileSuccess,
} from "./slice";
import { fetchAllMembersInWorkspace } from "../workspace/actions";
import { navigateTo } from "../../utilis/navigationRef";
import { showNotification } from "../../service/Notification/notificationToast";

export const getWorkspaceProfile = (workspaceId, isRefresh) => async (dispatch) => {
  if(isRefresh) {
    dispatch(fetchProfileStart());
  }
  try {
    const response = await makeRequest({
      method: "GET",
      url: `workspace/${workspaceId}/member/profile`,
    });

    if (response?.data?.success) {
      dispatch(fetchProfileSuccess(response?.data?.data));
    }
  } catch (error) {
    dispatch(
      fetchProfileFailure(
        error?.response?.data?.message || "Error fetching workspace profile"
      )
    );
    showNotification.error(
      error?.response?.data?.message || "Error fetching workspace profile"
    );
    if(error?.response?.data?.message === "You are not a member of this workspace") {
      navigateTo('/get-started');
    }
  }
};

export const updateWorkspaceProfile = (updatedProfile) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "PATCH",
      url: "/workspace/members/profile",
      data: updatedProfile,
    });
    if (response?.data?.success) {
      dispatch(getWorkspaceProfile(updatedProfile?.workspaceId));
    }
  } catch (error) {
    dispatch(
      fetchProfileFailure(error.response?.data?.message || error.message)
    );
    showNotification.error(error.response?.data?.message || error.message);
  }
};

export const updateWorkspaceProfileRole = (data) => async (dispatch) => {
  try {
    const response = await makeRequest({
      method: "PATCH",
      url: "workspace/members/profile/update/role",
      data: data,
    });
    if (response?.data?.success) {
      dispatch(getWorkspaceProfile(data?.workspaceId));
      dispatch(fetchAllMembersInWorkspace({workspaceId: data?.workspaceId}))
      showNotification.success(response?.data?.message || "Role is updated.");
    }
  } catch (error) {
    dispatch(
      fetchProfileFailure(error.response?.data?.message || error.message)
    );
    showNotification.error(error.response?.data?.message || error.message);
  }
};

