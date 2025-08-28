import { createSlice } from "@reduxjs/toolkit";

const typingStatusSlice = createSlice({
  name: "old-messages",
  initialState: {
    typingStatusInfo: null,
    typingStatusChannelInfo: null,
  },
  reducers: {
    fetchTypingStatus: (state, action) => {
      state.typingStatusInfo = action.payload;
    },
    fetchTypingStatusForChannel: (state, action) => {
      state.typingStatusChannelInfo = action.payload;
    },
    resetTypingStatus: (state) => {
      state.typingStatusChannelInfo = null;
      state.typingStatusInfo = null;
    },
  },
});

export const {
  fetchTypingStatus,
  fetchTypingStatusForChannel,
  resetTypingStatus,
} = typingStatusSlice.actions;

export default typingStatusSlice.reducer;
export const typingStatus = (state) => state.typingStatus;
