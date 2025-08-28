import makeRequest from "../../service/makeRequest";
import { showNotification } from "../../service/Notification/notificationToast";
import {
  currentStatusChoicesFailure,
  currentStatusChoicesSuccess,
  startAddLoading,
  startCurrentStatusChoices,
} from "./slice";

export const getCurrentStatusChoices = (workspaceId) => async (dispatch) => {
  dispatch(startCurrentStatusChoices());
  try {
    const response = await makeRequest({
      method: "GET",
      url: `/workspace/${workspaceId}/status-choices`,
    });
    if (response?.data?.success) {
      dispatch(currentStatusChoicesSuccess(response?.data?.data));
    }
  } catch (error) {
    console.log(error);
    dispatch(currentStatusChoicesFailure());
  }
};

//send in array
export const addStatusChoices =
  (statusChoices, workspaceId) => async (dispatch) => {
    dispatch(startAddLoading());
    try {
      const response = await makeRequest({
        method: "PUT",
        url: `/workspace/${workspaceId}/status-choices`,
        data: statusChoices,
      });
      if (response?.data?.success) {
        dispatch(getCurrentStatusChoices(workspaceId));
        showNotification.success(response?.data?.message);
      }
    } catch (error) {
      console.log(error);
      dispatch(currentStatusChoicesFailure());
    }
  };

export const resetDefaultStatusChoices = (workspaceId) => async (dispatch) => {
  dispatch(startCurrentStatusChoices());
  try {
    const response = await makeRequest({
      method: "POST",
      url: `/workspace/${workspaceId}/status-choices/reset-defaults`,
      data: {
        workspaceId: workspaceId,
      },
    });
    if (response?.data?.success) {
      dispatch(getCurrentStatusChoices(workspaceId));
    }
  } catch (error) {
    console.log(error);
    dispatch(currentStatusChoicesFailure());
  }
};

export const removecStatusChoice =
  (statusChoice, workspaceId) => async (dispatch) => {
    dispatch(startCurrentStatusChoices());
    try {
      const response = await makeRequest({
        method: "POST",
        url: `/workspace/${workspaceId}/status-choices/remove`,
        data: statusChoice,
      });
      if (response?.data?.success) {
        dispatch(getCurrentStatusChoices(workspaceId));
        showNotification.success(response?.data?.message);
      }
    } catch (error) {
      console.log(error);
      dispatch(currentStatusChoicesFailure());
    }
  };
