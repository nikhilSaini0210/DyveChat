import { createSlice } from "@reduxjs/toolkit";

export const currentStatusChoicesSlice = createSlice({
  name: "status-choices",
  initialState: {
    currentStatusInfo: null,
    startLoading: false,
    loading: false,
    error: null,
    success: false,
    addLoading: false,
    delLoading: null,
    resetLoading: false,
  },
  reducers: {
    startGetStatus: (state) => {
      state.startLoading = true;
    },
    startAddLoading: (state) => {
      state.addLoading = true;
    },
    startDeleteStatus: (state, action) => {
      state.delLoading = action.payload;
    },
    startResetStatus: (state) => {
      state.resetLoading = true;
    },
    startCurrentStatusChoices: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    currentStatusChoicesSuccess: (state, action) => {
      state.currentStatusInfo = action.payload;
      state.loading = false;
      state.error = null;
      state.success = true;
      state.addLoading = false;
      state.delLoading = null;
      state.resetLoading = false;
      state.startLoading = false;
    },
    currentStatusChoicesFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.success = false;
      state.addLoading = false;
      state.delLoading = null;
      state.resetLoading = false;
      state.startLoading = false;
    },

    clearCurrentStatusChoices: (state) => {
      state.currentStatusInfo = null;
      state.loading = false;
      state.error = null;
      state.success = true;
      state.addLoading = false;
      state.delLoading = null;
      state.resetLoading = false;
      state.startLoading = false;
    },
    currentStatusChoicesUnsuccess: (state) => {
      state.loading = false;
      state.success = false;
      state.addLoading = false;
      state.delLoading = null;
      state.resetLoading = false;
      state.startLoading = false;
    },
    resetStatusChoices: (state) => {
      state.currentStatusInfo = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.addLoading = false;
      state.delLoading = null;
      state.resetLoading = false;
      state.startLoading = false;
    },
  },
});

export const {
  startCurrentStatusChoices,
  currentStatusChoicesFailure,
  currentStatusChoicesSuccess,
  clearCurrentStatusChoices,
  currentStatusChoicesUnsuccess,
  startAddLoading,
  startDeleteStatus,
  startResetStatus,
  startGetStatus,
  resetStatusChoices,
} = currentStatusChoicesSlice.actions;
export default currentStatusChoicesSlice.reducer;
export const currentStatusChoices = (state) => state.currentStatusChoices;
