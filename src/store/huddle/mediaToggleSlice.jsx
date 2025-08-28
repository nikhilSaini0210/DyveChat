import { createSlice } from "@reduxjs/toolkit";

const mediaToggleSlice = createSlice({
  name: "media-toggle",
  initialState: {
    mediaToggle: null,
    error: null,
  },
  reducers: {
    startMediaToggled: (state) => {
      state.participantMembers = null;
      state.error = null;
    },
    mediaToggledSuccess: (state, action) => {
      state.participantMembers = action.payload;
      state.error = null;
    },
    mediaToggledFail: (state, action) => {
      state.participantMembers = null;
      state.error = action.payload;
    },
  },
});

export const { startMediaToggled, mediaToggledSuccess, mediaToggledFail } =
  mediaToggleSlice.actions;
export default mediaToggleSlice.reducer;
export const mediaToggled = (state) => state.mediaToggled;
