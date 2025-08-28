import { createSlice } from "@reduxjs/toolkit";

const dmsSlice = createSlice({
  name: "dms",
  initialState: {
    dms: null,
    loading: false,
    error: null,
  },
  reducers: {
    fetchDmsStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchDmsSuccess: (state, action) => {
      state.loading = false;
      state.dms = action.payload;
    },
    fetchDmsFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
      state.dms = [];
    },
    clearDms: (state) => {
      state.dms = null;
    },
    resetDms:(state) => {
      state.dms = null;
      state.error = null;
      state.loading = false;
    }
  },
});

export const { fetchDmsStart, fetchDmsSuccess, fetchDmsFailure, clearDms, resetDms } =
  dmsSlice.actions;

export default dmsSlice.reducer;
export const allDms = (state) => state.allDms;
