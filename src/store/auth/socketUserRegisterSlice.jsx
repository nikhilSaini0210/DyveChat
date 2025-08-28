import { createSlice } from "@reduxjs/toolkit";

export const socketUserRegisterSlice = createSlice({
  name: "user-register-to-socket",
  initialState: {
    isUserToSocket: false,
  },
  reducers: {
    startUserRegisterToSocket: (state) => {
      state.isUserToSocket = false;
    },
    userRegisterToSocketSuccess: (state) => {
      state.isUserToSocket = true;
    },
    userRegisterToSocketFail: (state) => {
      state.isUserToSocket = false;
    },
  },
});

export const {
  startUserRegisterToSocket,
  userRegisterToSocketSuccess,
  userRegisterToSocketFail,
} = socketUserRegisterSlice.actions;
export default socketUserRegisterSlice.reducer;
export const userRegisterToSocket = (state) => state.userRegisterToSocket;
