import { createSlice } from "@reduxjs/toolkit";

export const createdWorkspaceSlice = createSlice({
  name: "createdworkspace",
  initialState: {
    workspaceInfo: null,
    isLoading: false,
    error: null,
    success: false,
  },
  reducers: {
    setIsLoading: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    setWorkspace: (state, action) => {
      state.workspaceInfo = action.payload;
      state.isLoading = false;
      state.error = null;
      state.success = true;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
      state.success = false;
    },
    clearWorkspace: (state) => {
      state.workspaceInfo = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
    resetCreateWorkspace: (state) => {
      state.workspaceInfo = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  setIsLoading,
  setError,
  setWorkspace,
  clearWorkspace,
  resetCreateWorkspace,
} = createdWorkspaceSlice.actions;

export default createdWorkspaceSlice.reducer;
export const createdWorkspace = (state) => state.createdWorkspace;
