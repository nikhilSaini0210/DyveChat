import { createSlice } from "@reduxjs/toolkit";

export const workspaceProfileSlice = createSlice({
  name: "workspaceProfile",
  initialState: {
    workspaceProfileInfo: null,
    loading: false,
    updateLoading: false,
    error: null,
    success: false,
  },
  reducers: {
    startUpdateProfile: (state) => {
      state.updateLoading = true;
      state.success = false;
      state.error = null;
    },
    fetchProfileStart: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    fetchProfileSuccess: (state, action) => {
      state.workspaceProfileInfo = action.payload;
      state.loading = false;
      state.error = null;
      state.success = true;
      state.updateLoading = false;
    },
    fetchProfileFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.success = false;
      state.updateLoading = false;
    },
    clearProfile: (state) => {
      state.workspaceProfileInfo = null;
      state.loading = false;
      state.error = null;
      state.success = false;
      state.updateLoading = false;
    },
    setProfileUnsuccess: (state) => {
      state.loading = false;
      state.success = false;
      state.updateLoading = false;
    },
    resetStateWorkspaceProfile: (state) => {
      state.workspaceProfileInfo = null;
      state.loading = false;
      state.updateLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  fetchProfileStart,
  fetchProfileSuccess,
  fetchProfileFailure,
  clearProfile,
  setProfileUnsuccess,
  startUpdateProfile,
  resetStateWorkspaceProfile,
} = workspaceProfileSlice.actions;

export default workspaceProfileSlice.reducer;
export const workspaceProfile = (state) => state.workspaceProfile;
