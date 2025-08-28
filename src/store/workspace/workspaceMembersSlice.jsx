import { createSlice } from "@reduxjs/toolkit";

export const workspaceMembersSlice = createSlice({
  name: "workspace-members",
  initialState: {
    workspaceMembers: null,
    isLoading: false,
    error: null,
    success: false,
    removeLoading: false,
    isRemoved: false,
  },
  reducers: {
    startWorkspaceMembers: (state) => {
      state.isLoading = true;
      state.error = null;
      state.success = false;
    },
    startRemoveWorkspaceMember: (state) => {
      state.removeLoading = true;
    },
    setWorkspaceMembersSuccess: (state, action) => {
      state.workspaceMembers = action.payload;
      state.isLoading = false;
      state.error = null;
      state.success = true;
      state.removeLoading = false;
    },
    setWorkspaceMembersError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
      state.success = false;
    },
    startWorkspaceMemberRemoved: (state) => {
      state.isRemoved = false;
    },
    successWorkspaceMemberRemoved: (state) => {
      state.isRemoved = true;
    },
    clearWorkspaceMembers: (state) => {
      state.workspaceMembers = null;
      state.isLoading = false;
      state.error = null;
      state.success = false;
      state.removeLoading = false;
    },
  },
});

export const {
  startWorkspaceMembers,
  setWorkspaceMembersError,
  setWorkspaceMembersSuccess,
  clearWorkspaceMembers,
  startRemoveWorkspaceMember,
  startWorkspaceMemberRemoved,
  successWorkspaceMemberRemoved,
  // removeWorkspaceMember,
} = workspaceMembersSlice.actions;

export default workspaceMembersSlice.reducer;
export const wsMembers = (state) => state.wsMembers;
