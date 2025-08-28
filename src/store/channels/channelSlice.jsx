import { createSlice } from "@reduxjs/toolkit";

const channelSlice = createSlice({
  name: "channel",
  initialState: {
    channel: null,
    loading: false,
    error: null,
    success: false,
    updateLoading: false,
  },
  reducers: {
    startUpdate: (state) => {
      state.updateLoading = true;
      state.error = null;
      state.success = false;
    },
    fetchChannelStart: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    fetchChannelSuccess: (state, action) => {
      state.loading = false;
      state.channel = action.payload;
      state.error = null;
      state.success = true;
      state.updateLoading = false;
    },
    fetchChannelFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
      state.updateLoading = false;
    },
    clearFetchChannel: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.channel = null;
      state.updateLoading = false;
    },
    resetSuccess: (state) => {
      state.success = false;
    },
  },
});

export const {
  fetchChannelStart,
  fetchChannelSuccess,
  fetchChannelFailure,
  clearFetchChannel,
  startUpdate,
  resetSuccess,
} = channelSlice.actions;

export default channelSlice.reducer;

export const getChannel = (state) => state.getChannel;
