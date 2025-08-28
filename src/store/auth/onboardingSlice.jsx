import { createSlice } from "@reduxjs/toolkit";

export const onboardingSlice = createSlice({
  name: "onboarding",
  initialState: {
    isGetStartedCompleted: false,
  },
  reducers: {
    completeGetStarted: (state) => {
        state.isGetStartedCompleted = true;
    },
  },
});

export const { completeGetStarted } = onboardingSlice.actions;
export default onboardingSlice.reducer;
export const onboarding = (state) => state.onboarding;
