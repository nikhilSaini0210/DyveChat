import { fetchDmsStart, fetchDmsSuccess, fetchDmsFailure } from "./dmsSlice";
import makeRequest from "../../service/makeRequest";
import { API_ENDPOINTS } from "../../service/config";
import {
  fetchSpecificDmFailure,
  fetchSpecificDmStart,
  fetchSpecificDmSuccess,
} from "./specificDmSlice";

export const fetchAllDms = (data, isRefresh) => async (dispatch) => {
  if (isRefresh) {
    dispatch(fetchDmsStart());
  }
  try {
    const response = await makeRequest({
      method: "POST",
      url: API_ENDPOINTS.GET_ALL_DM_CONVERSATION,
      data: data,
    });

    if (response?.data?.success) {
      const dms = response?.data?.data;
      dispatch(fetchDmsSuccess(dms));
    }
  } catch (error) {
    dispatch(
      fetchDmsFailure(error?.response?.data?.message || "Failed to fetch DMs")
    );
  }
};

export const fetchSpecificDms =
  (conversationId, workspaceId) => async (dispatch) => {
    dispatch(fetchSpecificDmStart());
    try {
      const response = await makeRequest({
        method: "POST",
        url: `${API_ENDPOINTS.SPECFICE_DMS}/${conversationId}`,
        data: { workspaceId: workspaceId },
      });

      if (response?.data?.success) {
        const dm = response?.data?.data;
        dispatch(fetchSpecificDmSuccess(dm));
      }
    } catch (error) {
      dispatch(
        fetchSpecificDmFailure(
          error?.response?.data?.message || "Failed to fetch DMs"
        )
      );
    }
  };
