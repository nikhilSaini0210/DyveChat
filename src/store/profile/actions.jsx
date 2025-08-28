import { clearProfile, setError, setLoading, setProfile } from "./slice";
import {
  API_ENDPOINTS,
  COOKIES_KEYS,
  LOCAL_SERVER,
} from "../../service/config";
import makeRequest from "../../service/makeRequest";
import { clearUser, setUser } from "../auth/slice";
import Cookies from "js-cookie";
import axios from "axios";
import { login } from "../auth/authSlice";
import { showNotification } from "../../service/Notification/notificationToast";

// Home
export const getProfile = (data) => async (dispatch) => {
  dispatch(setLoading());
  try {
    const response = await makeRequest({
      method: "GET",
      url: `${API_ENDPOINTS.PROFILE}/`,
    });
    if (response?.data?.success) {
      dispatch(setProfile(response?.data?.data));

      if (data?.token) {
        dispatch(login(data?.token));
        dispatch(setUser(response?.data?.data));
      }
    }
  } catch (error) {
    const errMsg = error.response?.data?.message;
    dispatch(setError(errMsg || error.message));
    if (
      errMsg !== "User belonging to this token no longer exists" &&
      errMsg !== "Token is no longer valid"
    ) {
      showNotification.error(errMsg || error.message);
    }
  }
};

// profileDropDown
export const updateProfile = (profileData) => async (dispatch) => {
  dispatch(setLoading());
  // console.log(profileData)
  try {
    const response = await makeRequest({
      method: "PUT",
      url: API_ENDPOINTS.PROFILE,
      data: profileData,
    });
    if (response?.data?.success) {
      dispatch(setProfile(response?.data?.message));
      dispatch(setUser(response?.data?.message));
    }
  } catch (error) {
    dispatch(setError(error.response?.data?.message || error.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};

// profileDropDown
export const deleteProfile = () => async (dispatch) => {
  dispatch(setLoading());
  try {
    const token = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);
    const response = await axios.delete(
      `${LOCAL_SERVER}${API_ENDPOINTS.PROFILE}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );
    if (response?.data?.success) {
      dispatch(clearProfile());
      dispatch(clearUser());
      Cookies.remove(COOKIES_KEYS.ACCESS_TOKEN);
      showNotification.success(response.data?.message);
    }
  } catch (error) {
    dispatch(setError(error.response?.data?.message || error.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};
