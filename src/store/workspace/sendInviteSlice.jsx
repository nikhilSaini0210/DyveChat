import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  loading: false,
  success: false,
  error: null,
  copyloading: false,
};

const sendInviteSlice = createSlice({
  name: "sendInvite",
  initialState,
  reducers: {
    sendInviteStart: (state) => {
      state.loading = true;
      state.success = false;
      state.error = null;
    },
    copyInviteStart: (state) => {
      state.copyloading = true;
      state.success = false;
      state.error = null;
    },
    sendInviteSuccess: (state) => {
      state.loading = false;
      state.success = true;
      state.error = null;
      state.copyloading = false;
    },
    sendInviteFailure: (state, action) => {
      state.loading = false;
      state.success = false;
      state.error = action.payload;
      state.copyloading = false;
    },
    clearSendInvite: (state) => {
      state.loading = false;
      state.success = false;
      state.error = null;
      state.copyloading = false;
    },
  },
});

export const {
  sendInviteStart,
  sendInviteSuccess,
  sendInviteFailure,
  clearSendInvite,
  copyInviteStart,
} = sendInviteSlice.actions;

export default sendInviteSlice.reducer;

export const sendInvited = (state) => state.sendInvite;
