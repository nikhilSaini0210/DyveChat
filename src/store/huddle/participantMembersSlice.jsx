import { createSlice } from "@reduxjs/toolkit";

const participantMembersSlice = createSlice({
  name: "participant-Members",
  initialState: {
    participantMembers: null,
    error: null,
  },
  reducers: {
    startFetchHuddleParticipantMembers: (state) => {
      state.participantMembers = null;
      state.error = null;
    },
    fetchHuddleParticipantMembersSuccess: (state, action) => {
      state.participantMembers = action.payload;
      state.error = null;
    },
    fetchHuddleParticipantMembersFail: (state, action) => {
      state.participantMembers = null;
      state.error = action.payload;
    },
  },
});

export const {
  startFetchHuddleParticipantMembers,
  fetchHuddleParticipantMembersSuccess,
  fetchHuddleParticipantMembersFail,
} = participantMembersSlice.actions;
export default participantMembersSlice.reducer;
export const huddleParticipantMembers = (state) =>
  state.huddleParticipantMembers;
