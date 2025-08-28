import { createSlice } from "@reduxjs/toolkit";

export const selectedWorkspaceSlice = createSlice({
    name: "selectedworkspace",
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
        setSelectedWorkspace: (state, action) => {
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
        clearSelectedWorkspace: (state) => {
            state.workspaceInfo = null;
            state.isLoading = false;
            state.error = null;
            state.success = false;
        },
    },
});

export const { setIsLoading, setError, setSelectedWorkspace, clearSelectedWorkspace } =
    selectedWorkspaceSlice.actions;

export default selectedWorkspaceSlice.reducer;
export const selectedWorkspace = (state) => state.selectedWorkspace;