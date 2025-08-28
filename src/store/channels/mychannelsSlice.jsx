import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  channels: null,
  loading: false,
  error: null,
  success: false,
  createLoading: false,
  ucLoading: false,
  dcLoading: false,
  acLoading: false,
  isArchiveLoading: false,
};

export const mychannelsSlice = createSlice({
  name: "mychannel",
  initialState,
  reducers: {
    startCreateChannel: (state) => {
      state.createLoading = true;
      state.error = null;
      state.success = false;
    },
    startUpdateChannel: (state) => {
      state.ucLoading = true;
      state.error = null;
      state.success = false;
    },
    startDeleteChannel: (state) => {
      state.dcLoading = true;
      state.error = null;
      state.success = false;
    },
    startArchiveChannel: (state) => {
      state.acLoading = true;
      state.error = null;
      state.success = false;
    },
    fetchChannelsStart: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    fetchChannelsSuccess: (state, action) => {
      state.loading = false;
      state.channels = action.payload;
      state.success = true;
      state.createLoading = false;
      state.ucLoading = false;
      state.dcLoading = false;
      state.acLoading = false;
    },
    fetchChannelsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
      state.createLoading = false;
      state.ucLoading = false;
      state.dcLoading = false;
      state.acLoading = false;
    },
    resetFetchChannels: (state) => {
      state.loading = false;
      state.success = false;
      state.createLoading = false;
      state.ucLoading = false;
      state.dcLoading = false;
      state.acLoading = false;
    },
    clearChannels: (state) => {
      state.channels = null;
      state.success = false;
    },
    resetChannels: (state) => {
      state.channels = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.createLoading = false;
      state.ucLoading = false;
      state.dcLoading = false;
      state.acLoading = false;
    },
    startArchive: (state, action) => {
      state.isArchiveLoading = action.payload;
    },
  },
});

export const {
  fetchChannelsStart,
  fetchChannelsSuccess,
  fetchChannelsFailure,
  resetFetchChannels,
  startCreateChannel,
  startUpdateChannel,
  startDeleteChannel,
  startArchiveChannel,
  clearChannels,
  resetChannels,
  startArchive,
} = mychannelsSlice.actions;

export default mychannelsSlice.reducer;

export const myChannels = (state) => state.myChannels;
