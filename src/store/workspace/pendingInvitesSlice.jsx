import { createSlice } from "@reduxjs/toolkit";

export const pendingInvitesSlice = createSlice({
    name: "pendinginvites",
    initialState: {
        loading: false,
        invites: null,
        error: null,
        success: false,
    },
    reducers: {
        setPendingInvitesLoading: (state) => {
            state.loading = true;
            state.invites = null;
            state.error = null;
            state.success = false;
        },
        setPendingInvites: (state, action) => {
            state.invites = action.payload;
            state.loading = false;
            state.error = null;
            state.success = true;
        },
        setPendingInvitesError: (state, action) => {
            state.error = action.payload;
            state.loading = false;
            state.invites = null;
            state.success = false;
        },
        clearPendingInvitesState: (state) => {
            state.loading = false;
            state.invites = null;
            state.error = null;
            state.success = false;
        }
    },
});

export const { setPendingInvitesLoading, setPendingInvites, setPendingInvitesError, clearPendingInvitesState } = pendingInvitesSlice.actions;
export default pendingInvitesSlice.reducer;
export const pendingInvites = (state) => state.pendingInvites;