import makeRequest from "../../service/makeRequest";
import {
    fetchThreadStart,
    fetchThreadSuccess,
    fetchThreadFailure,
} from "./slice";


export const fetchThreadMessages = (messageId) => async (dispatch) => {
    dispatch(fetchThreadStart());
    try {
        const response = await makeRequest({
            method: "GET",
            url: `/message/${messageId}/thread`,
        });
        if (response?.statusText === "OK") {
            dispatch(fetchThreadSuccess(response?.data));
        }
        
    } catch (error) {
        dispatch(
            fetchThreadFailure(
                error?.response?.data?.message || "Failed to fetch thread messages"
            )
        );
    }
  };