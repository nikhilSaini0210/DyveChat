import { createSlice } from "@reduxjs/toolkit";

export const deleteSlice = createSlice({
    name: "deleteworkspace",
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
        clearDeleteState: (state) => {
            state.loading = false;
            state.message = null;
            state.error = null;
            state.success = false;
        }
    },
});

export const { setLoading, setMessage, setError, clearDeleteState } = deleteSlice.actions;
export default deleteSlice.reducer;
export const deleteWorkspace = (state) => state.deleteWorkspace;