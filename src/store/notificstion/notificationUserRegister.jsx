import { createSlice } from "@reduxjs/toolkit";

export const notificationUserRegisterSlice = createSlice({
  name: "user-register-to-Notification",
  initialState: {
    isUserToNotification: false,
  },
  reducers: {
    startUserRegisterToNotification: (state) => {
      state.isUserToNotification = false;
    },
    userRegisterToNotificationSuccess: (state) => {
      state.isUserToNotification = true;
    },
    userRegisterToNotificationFail: (state) => {
      state.isUserToNotification = false;
    },
  },
});

export const {
  startUserRegisterToNotification,
  userRegisterToNotificationSuccess,
  userRegisterToNotificationFail,
} = notificationUserRegisterSlice.actions;
export default notificationUserRegisterSlice.reducer;
export const userRegisterToNotification = (state) =>
  state.userRegisterToNotification;
