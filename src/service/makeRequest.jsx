import axios from "axios";
import { COOKIES_KEYS, LOCAL_SERVER } from "./config";
import Cookies from "js-cookie";
import { navigateTo } from "../utilis/navigationRef";
import { encryptionService } from "../utilis/encryptionUtilities";

const axiosInstance = axios.create({
  baseURL: LOCAL_SERVER,
});

const makeRequest = async ({
  method,
  url,
  data = null,
  params = null,
  headers = {},
}) => {
  try {
    const isFormData = data instanceof FormData;
    // let requestData = data;

    // // Encrypt data if not FormData and data exists
    // if (data && !isFormData) {
    //   requestData = { encryptedData: encryptionService.encryptData(data) };
    // }
    const response = await axiosInstance({
      method: method,
      url: url,
      data: data,
      params: params,
      headers: {
        ...(isFormData ? {} : { "Content-Type": "application/json" }), // Only set Content-Type if NOT FormData
        Authorization: `Bearer ${Cookies.get(COOKIES_KEYS.ACCESS_TOKEN)}`,
        ...headers,
      }, // Merge default headers with additional headers
    });

    // if (response?.data?.encryptedData) {
    //   response.data = encryptionService.decryptData(
    //     response.data.encryptedData
    //   );
    // }

    return response;
  } catch (error) {
    if (
      error?.response?.status === 401 ||
      error?.response?.data.message === "Could not authenticated"
    ) {
      Cookies.remove(COOKIES_KEYS.ACCESS_TOKEN);
      navigateTo("/login");
    }

    // if (error?.response?.data?.encryptedData) {
    //   error.response.data = encryptionService.decryptData(
    //     error.response.data.encryptedData
    //   );
    // }

    throw error;
  }
};

export default makeRequest;
