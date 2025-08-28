import { createSlice } from "@reduxjs/toolkit";

export const userProfileSlice = createSlice({
  name: "userProfile",
  initialState: {
    userProfileInfo: null,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    userProfileStart: (state) => {
      state.loading = true;
      state.error = null;
      state.success = false;
    },
    userProfileSuccess: (state, action) => {
      state.userProfileInfo = action.payload;
      state.loading = false;
      state.error = null;
      state.success = true;
    },
    userProfileFailure: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.success = false;
    },
    resetStateUserProfile: (state) => {
      state.userProfileInfo = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    }
  },
});

export const {
  userProfileStart,
  userProfileSuccess,
  userProfileFailure,
  resetStateUserProfile,
} = userProfileSlice.actions;

export default userProfileSlice.reducer;
export const userProfile = (state) => state.userProfile;
