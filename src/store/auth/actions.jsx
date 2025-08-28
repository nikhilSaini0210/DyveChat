import makeRequest from "../../service/makeRequest";
import { setError, setLoading, setUser } from "./slice";
import { API_ENDPOINTS, COOKIES_KEYS } from "../../service/config";
import Cookies from "js-cookie";
import { clearProfile } from "../profile/slice";
import { getLocalStorageItem } from "../../utilis/localStorage";
import { navigateTo } from "../../utilis/navigationRef";
import { login, logout } from "./authSlice";
import { logoutResets } from "../resetAllStates/logoutRest";
import { showNotification } from "../../service/Notification/notificationToast";

export const registerUser = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await makeRequest({
      method: "POST",
      url: API_ENDPOINTS.REGISTER,
      data: credentials,
    });

    if (response?.data?.success) {
      showNotification.success(response.data.message);
      window.location.href = "/login";
    }
  } catch (error) {
    dispatch(setError(error.response.data.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};

export const loginUser = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await makeRequest({
      method: "POST",
      url: API_ENDPOINTS.LOGIN,
      data: credentials,
    });
    if (response?.data?.success) {
      const { accessToken, user } = response.data.data;
      dispatch(setUser(user));
      Cookies.set(COOKIES_KEYS.ACCESS_TOKEN, accessToken, {
        expires: 7,
        secure: true,
        sameSite: "Strict",
      });
      showNotification.success(response.data.message);
    }
  } catch (error) {
    dispatch(setError(error.response?.data?.message || error.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};

export const magicLogin = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await makeRequest({
      method: "POST",
      url: `${API_ENDPOINTS.MAGIC_LOGIN}/`,
      data: credentials,
    });

    if (response?.data?.success) {
      // const { isNewUser } = response?.data?.data;

      const { email } = credentials;
      if (email) {
        dispatch(setLoading(false));
        navigateTo("/verify-otp", { email });
        showNotification.success(response?.data?.message);
      } else {
        showNotification.error("Email is missing in credentials");
        dispatch(setLoading(false));
      }
    }
  } catch (error) {
    dispatch(setError(error.response?.data?.message || error.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};

export const magicLoginVerify = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await makeRequest({
      method: "POST",
      url: `${API_ENDPOINTS.MAGIC_LOGIN_VERIFY}/`,
      data: credentials,
    });

    if (response && response.data && response.data.success && response.data.data) {
      const { accessToken, user } = response.data.data;
      // console.log(accessToken, user);
      dispatch(login(accessToken));
      dispatch(setUser(user));
      Cookies.set(COOKIES_KEYS.ACCESS_TOKEN, accessToken, {
        expires: 7,
        secure: true,
        sameSite: "Strict",
      });

      // const acceptInvite =  Cookies.get(COOKIES_KEYS.ACCEPT_INVITE);
      const acceptInvite = await getLocalStorageItem(
        COOKIES_KEYS.ACCEPT_INVITE
      );

      if (acceptInvite) {
        navigateTo(`/accept-invite`);
      } else {
        // await connectSocket(SOCKET_SERVER);
        navigateTo("/get-started");
      }

      showNotification.success(response?.data?.message);
    }
  } catch (error) {
    dispatch(setError(error.response?.data?.message || error.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};

export const logoutUser = (credentials) => async (dispatch) => {
  dispatch(setLoading(true));
  try {
    const response = await makeRequest({
      method: "POST",
      url: `${API_ENDPOINTS.LOGOUT}/`,
      data: credentials,
    });

    if (response?.data?.success) {
      showNotification.success(response?.data?.message);
      dispatch(logout());
      dispatch(logoutResets());
      dispatch(clearProfile());
      Cookies.remove(COOKIES_KEYS.ACCESS_TOKEN);
    }
  } catch (error) {
    dispatch(setError(error?.response?.data?.message));
    showNotification.error(error.response?.data?.message || error.message);
  }
};
