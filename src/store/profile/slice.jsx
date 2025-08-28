import { createSlice } from "@reduxjs/toolkit";

export const profileSlice = createSlice({
  name: "profile",
  initialState: {
    profileInfo: null,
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
    setProfile: (state, action) => {
      state.profileInfo = action.payload;
      state.loading = false;
      state.error = null;
      state.success = true;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.success = false;
    },
    clearProfile: (state) => {
      state.profileInfo = null;
      state.loading = false;
      state.error = null;
      state.success = true;
    },
    setProfileUnsuccess: (state) => {
      state.loading = false;
      state.success = false;
    },
    resetProfile: (state) => {
      state.profileInfo = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const {
  setLoading,
  setError,
  setProfile,
  clearProfile,
  setProfileUnsuccess,
  resetProfile,
} = profileSlice.actions;
export default profileSlice.reducer;
export const profile = (state) => state.profile;
