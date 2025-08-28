import { createSlice } from "@reduxjs/toolkit";

const channelMembersSlice = createSlice({
  name: "channelMembers",
  initialState: {
    members: null,
    loading: false,
    error: null,
    success: false,
    amLoading: false,
    lcLoading: false,
    rfcLoading: false,
  },
  reducers: {
    addMemberStart: (state) => {
      state.amLoading = true;
      state.error = null;
      state.success = false;
    },
    leaveChannelStart: (state) => {
      state.lcLoading = true;
      state.error = null;
      state.success = false;
    },
    removeFromChannel: (state) => {
      state.rfcLoading = true;
      state.error = null;
      state.success = false;
    },
    fetchMembersStart: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    fetchMembersSuccess: (state, action) => {
      state.loading = false;
      state.members = action.payload;
      state.error = null;
      state.success = true;
      state.amLoading = false;
      state.lcLoading = false;
      state.rfcLoading = false;
    },
    fetchMembersFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.success = false;
      state.amLoading = false;
      state.lcLoading = false;
      state.rfcLoading = false;
    },
    clearFetchMembers: (state) => {
      state.loading = false;
      state.error = null;
      state.success = false;
      state.amLoading = false;
      state.lcLoading = false;
      state.rfcLoading = false;
    },
    resetMembers: (state) => {
      state.loading = false;
      state.members = null;
      state.error = null;
      state.success = false;
      state.amLoading = false;
      state.lcLoading = false;
      state.rfcLoading = false;
    }
  },
});

export const {
  fetchMembersStart,
  fetchMembersSuccess,
  fetchMembersFailure,
  clearFetchMembers,
  addMemberStart,
  leaveChannelStart,
  removeFromChannel,
  resetMembers,
} = channelMembersSlice.actions;

export default channelMembersSlice.reducer;

export const getAllChannelsMembers = (state) => state.getAllChannelsMembers;
