import { createSlice } from "@reduxjs/toolkit";

const specificDmSlice = createSlice({
  name: "specific-dm",
  initialState: {
    specificDm: null,
    loading: false,
    error: null,
  },
  reducers: {
    fetchSpecificDmStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchSpecificDmSuccess: (state, action) => {
      state.loading = false;
      state.specificDm = action.payload;
    },
    fetchSpecificDmFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetSpecificDm: (state) => {
      state.specificDm = null;
      state.loading = false;
      state.error = null;
    }
  },
});

export const {
  fetchSpecificDmStart,
  fetchSpecificDmSuccess,
  fetchSpecificDmFailure,
  resetSpecificDm,
} = specificDmSlice.actions;

export default specificDmSlice.reducer;
export const dmSpecific = (state) => state.dmSpecific;
