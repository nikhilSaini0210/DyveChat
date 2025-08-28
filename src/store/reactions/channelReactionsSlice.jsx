import { createSlice } from "@reduxjs/toolkit";

export const channelReactionsSlice = createSlice({
  name: "createdworkspace",
  initialState: {
    reactions: null,
  },
  reducers: {
    setChannelReactions: (state, action) => {
      state.reactions = action.payload;
    },
  },
});

export const { setChannelReactions } = channelReactionsSlice.actions;

export default channelReactionsSlice.reducer;
export const channelReaction = (state) => state.channelReaction;
