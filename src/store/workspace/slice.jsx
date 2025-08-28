import { createSlice } from "@reduxjs/toolkit";

export const workspacesSlice = createSlice({
    name: "workspaces",
    initialState: {
        workspacesInfo: null,
        loading: false,
        error: null,
        success: false,
    },
    reducers: {
        setLoading: (state) => {
            state.loading = true;
            state.error = null;
            state.success = false;
        },
        setWorkspaces: (state, action) => {
            state.workspacesInfo = action.payload;
            state.loading = false;
            state.error = null;
            state.success = true;
        },
        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
            state.success = false;
        },
        clearWorkspaces: (state) => {
            state.workspacesInfo = null;
            state.loading = false;
            state.error = null;
            state.success = false;
        },
    },
});

export const { setLoading, setError, setWorkspaces, clearWorkspaces } =
    workspacesSlice.actions;

export default workspacesSlice.reducer;
export const getAllWorkspaces = (state) => state.workspaces;