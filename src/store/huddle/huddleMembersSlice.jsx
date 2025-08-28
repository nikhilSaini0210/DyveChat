import { createSlice } from "@reduxjs/toolkit";

const huddleMembersSlice = createSlice({
  name: "huddle-Members",
  initialState: {
    huddleMembers: null,
    error: null,
  },
  reducers: {
    startFetchHuddleMembers: (state) => {
      state.huddleMembers = null;
      state.error = null;
    },
    fetchHuddleMembersSuccess: (state, action) => {
      state.huddleMembers = action.payload;
      state.error = null;
    },
    fetchHuddleMembersFail: (state, action) => {
      state.huddleMembers = null;
      state.error = action.payload;
    },
  },
});

export const {
  startFetchHuddleMembers,
  fetchHuddleMembersSuccess,
  fetchHuddleMembersFail,
} = huddleMembersSlice.actions;
export default huddleMembersSlice.reducer;
export const stateHuddleMembers = (state) => state.stateHuddleMembers;
