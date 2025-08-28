import { createSlice } from "@reduxjs/toolkit";

export const updateSlice = createSlice({
    name: "updateworkspace",
    initialState: {
        loading: false,
        message: null,
        error: null,
        success: false,
    },
    reducers: {
        setLoading: (state) => {
            state.loading = true;
            state.message = null;
            state.error = null;
            state.success = false;
        },
        setMessage: (state, action) => {
            state.message = action.payload;
            state.loading = false;
            state.error = null;
            state.success = true;
        },
        setError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
            state.message = null;
            state.success = false;
        },
        clearUpdateState: (state) => {
            state.loading = false;
            state.message = null;
            state.error = null;
            state.success = false;
        }
    },
});

export const { setLoading, setMessage, setError, clearUpdateState } = updateSlice.actions;
export default updateSlice.reducer;
export const updatedWorkspace = (state) => state.updateWorkspace;