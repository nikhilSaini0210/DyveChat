import { createSlice } from "@reduxjs/toolkit";
import Cookies from "js-cookie";
import { COOKIES_KEYS } from "../../service/config";

export const authSlice = createSlice({
  name: "auth",
  initialState: {
    isAuthenticated:  !!Cookies.get(COOKIES_KEYS.ACCESS_TOKEN),
    token: Cookies.get(COOKIES_KEYS.ACCESS_TOKEN) || null,
  },
  reducers: {
    login: (state, action) => {
        state.isAuthenticated = true;
        state.token = action.payload;
        Cookies.set(COOKIES_KEYS.ACCESS_TOKEN, action.payload);
    },
    logout: (state) => {
        state.isAuthenticated = false;
        state.token = null;
        Cookies.remove(COOKIES_KEYS.ACCESS_TOKEN); 
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
export const auth = (state) => state.auth;