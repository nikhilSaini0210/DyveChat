import { createSlice } from "@reduxjs/toolkit";

export const userSlice = createSlice({
  name: "user",
  initialState: {
    userInfo: null,
    loading: false,
    error: null,
    success: false,
  },
  reducers: {
    setLoading: (state, action) => {
      state.loading = action.payload;
      state.error = null;
      state.success = false;
    },
    setUser: (state, action) => {
      state.userInfo = action.payload;
      state.loading = false;
      state.error = null;
      state.success = true;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
      state.success = false;
    },
    clearUser: (state) => {
      state.userInfo = null;
      state.loading = false;
      state.error = null;
      state.success = false;
    },
  },
});

export const { setLoading, setError, setUser, clearUser } = userSlice.actions;
export default userSlice.reducer;
export const user = (state) => state.user;
