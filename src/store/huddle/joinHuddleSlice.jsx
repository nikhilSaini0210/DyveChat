import { createSlice } from "@reduxjs/toolkit";

const joinHuddleSlice = createSlice({
  name: "joinHuddle",
  initialState: {
    isJoined: false,
    huddleStartData: null,
    huddleJoinedData: null,
    huddleId: null,
    channelId: null,
  },
  reducers: {
    huddleStarted: (state, action) => {
      state.huddleId = action.payload.huddleId;
      state.channelId = action.payload.channelId;
    },
    joinHuddle: (state, action) => {
      state.isJoined = true;
      state.huddleStartData = action.payload;
    },
    onJoinHuddleInvitation: (state) => {
      state.isJoined = false;
    },
    joinHuddleSuccess: (state, action) => {
      // state.isJoined = true;
      state.huddleJoinedData = action.payload;
    },
    declineHuddle: (state) => {
      state.isJoined = false;
      state.huddleStartData = null;
    },
    resetHuddleState: (state) => {
      state.isJoined = false;
      state.huddleStartData = null;
    },
  },
});

export const {
  joinHuddle,
  declineHuddle,
  joinHuddleSuccess,
  huddleStarted,
  onJoinHuddleInvitation,
} = joinHuddleSlice.actions;
export default joinHuddleSlice.reducer;
