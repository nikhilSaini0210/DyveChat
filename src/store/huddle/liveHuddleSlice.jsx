import { createSlice } from "@reduxjs/toolkit";

export const liveHuddleSlice = createSlice({
  name: "live-huddle",
  initialState: {
    isStartedHuddle: false,
    isJoinedHuddle: false,
    channelId: null,
    huddleId: null,
    participants: [],
    micOn: false,
    videoOn: false,
    preParticipants: [],
    preLoader: false,
  },
  reducers: {
    huddleStarted: (state) => {
      state.isStartedHuddle = true;
    },
    huddleStopped: (state) => {
      state.isStartedHuddle = false;
      state.isJoinedHuddle = false;
      state.channelId = null;
      state.huddleId = null;
      state.participants = [];
      state.micOn = false;
      state.videoOn = false;
      state.preParticipants = [];
      state.preLoader = false;
    },
    huddleJoinedStart: (state) => {
      state.isJoinedHuddle = true;
    },
    huddleJoinedSuccess: (state) => {
      state.isJoinedHuddle = false;
    },
    declineHuddle: (state) => {
      state.isJoinedHuddle = false;
      state.channelId = null;
      state.huddleId = null;
      state.preParticipants = [];
    },
    addHuddleSession: (state, action) => {
      if (
        state.huddleId !== action.payload.huddleId &&
        state.channelId !== action.payload.channelId
      ) {
        state.huddleId = action.payload.huddleId;
        state.channelId = action.payload.channelId;
      }
    },
    removeHuddleSession: (state) => {
      state.huddleId = null;
      state.channelId = null;
    },
    startPreLoader: (state) => {
      state.preLoader = true;
    },
    stopPreLoader: (state) => {
      state.preLoader = false;
    },
    addPreParticipants: (state, action) => {
      state.preParticipants = action.payload;
    },
    removePreParticipants: (state) => {
      state.preParticipants = [];
    },
    addParticipant: (state, action) => {
      
      if (
        state.huddleId === action.payload.huddleId &&
        state.channelId === action.payload.channelId
      ) {
        const newParticipants =
          Array.isArray(action.payload.participants) &&
          action.payload.participants;

        newParticipants.forEach((participant) => {
          const exists = state.participants.some(
            (p) => p.isActive && p.userId === participant.userId
          );
          if (!exists) {
            state.participants.push(participant);
          }
        });
      }
    },
    removeParticipant: (state, action) => {
      state.participants = state.participants.filter(
        (p) => p.userId !== action.payload.userId
      );
    },
    removeParticipants: (state) => {
      state.participants = [];
    },
    updateParticipant: (state, action) => {
      state.participants = state.participants.map((p) =>
        p.userId === action.payload.userId
          ? {
              ...p,
              isMuted: action.payload.isMuted,
              videoEnabled: action.payload.videoEnabled,
            }
          : p
      );
    },
    setStreamURL: (state, action) => {
      const updatedParticipants = state.participants.map((p) => {
        if (p.userId === action.payload.participantId) {
          return { ...p, streamURL: action.payload.streamURL };
        }
        return p;
      });

      if (
        !state.participants.some(
          (p) => p.userId === action.payload.participantId
        )
      ) {
        updatedParticipants.push({
          userId: action.payload.participantId,
          streamURL: action.payload.streamURL,
        });
      }

      state.participants = updatedParticipants;
    },
    toggle: (state, action) => {
      if (action.payload.type === "mic") {
        state.micOn = action.payload.enabled;
      } else if (action.payload.type === "video") {
        state.videoOn = action.payload.enabled;
      }
    },
  },
});

export const {
  huddleStarted,
  huddleStopped,
  huddleJoinedStart,
  huddleJoinedSuccess,
  declineHuddle,
  addHuddleSession,
  removeHuddleSession,
  startPreLoader,
  stopPreLoader,
  addPreParticipants,
  removePreParticipants,
  addParticipant,
  removeParticipant,
  updateParticipant,
  setStreamURL,
  toggle,
} = liveHuddleSlice.actions;
export default liveHuddleSlice.reducer;
export const liveHuddleStore = (state) => state.liveHuddleStore;
