import { createSlice } from "@reduxjs/toolkit";

const huddleSlice = createSlice({
  name: "huddle",
  initialState: {
    isOpen: false,
  },
  reducers: {
    openHuddle: (state) => {
      state.isOpen = true;
    },
    closeHuddle: (state) => {
      state.isOpen = false;
    },
  },
});

export const { openHuddle, closeHuddle, toggleHuddle } = huddleSlice.actions;
export default huddleSlice.reducer;