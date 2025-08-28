import { createSlice } from "@reduxjs/toolkit";

const unReadCounterSlice = createSlice({
  name: "unread-count",
  initialState: {
    channelUnreadCount: [],
    dmUnreadCount: [],
    newDm: [],
    dmReceipt: [],
    isinDm: null,
  },
  reducers: {
    fetchChannelUnreadCount: (state, action) => {
      const { channelId, unreadCount } = action.payload;
      const existingIndex = state.channelUnreadCount.findIndex(
        (item) => item.channelId === channelId
      );

      if (existingIndex !== -1) {
        if (unreadCount === 0) {
          state.channelUnreadCount.splice(existingIndex, 1);
        } else {
          state.channelUnreadCount[existingIndex] = { channelId, unreadCount };
        }
      } else {
        state.channelUnreadCount.push({ channelId, unreadCount });
      }
    },
    fetchDmReadReceipt: (state, action) => {
      const { dmId, userId, readAt } = action.payload;
      const existingIndex = state.dmReceipt.findIndex(
        (item) => item.dmId === dmId
      );

      if (existingIndex !== -1) {
        // Replace the existing record
        state.dmReceipt[existingIndex] = { dmId, userId, readAt };
      } else {
        // Push a new record
        state.dmReceipt.push({ dmId, userId, readAt });
      }
    },

    fetchDmUnreadCount: (state, action) => {
      const { dmId, unreadCount, senderId } = action.payload;
      const existingIndex = state.dmUnreadCount.findIndex(
        (item) => item.dmId === dmId
      );

      if (existingIndex !== -1) {
        if (unreadCount === 0) {
          state.dmUnreadCount.splice(existingIndex, 1);
        } else {
          state.dmUnreadCount[existingIndex] = { dmId, unreadCount, senderId };
        }
      } else {
        state.dmUnreadCount.push({ dmId, unreadCount, senderId });
      }
    },
    alreadyInDm: (state, action) => {
      state.isinDm = action.payload;
    },
    setNewDm: (state, action) => {
      const { dmId, message } = action.payload;
      const existingIndex = state.newDm.findIndex((item) => item.dmId === dmId);

      // Create new entry with timestamp
      const newDmEntry = {
        dmId,
        message: {
          ...message,
          timestamp: Date.now(),
        },
      };

      if (existingIndex !== -1) {
        // Update existing entry
        state.newDm[existingIndex] = newDmEntry;
      } else {
        // Add new entry
        state.newDm.push(newDmEntry);
      }
    },
    resetUnreadCount: (state) => {
      state.channelUnreadCount = [];
      state.dmUnreadCount = [];
      state.newDm = [];
      state.dmReceipt = [];
      state.isinDm = null;
    },
  },
});

export const {
  fetchChannelUnreadCount,
  fetchDmUnreadCount,
  setNewDm,
  fetchDmReadReceipt,
  alreadyInDm,
  resetUnreadCount,
} = unReadCounterSlice.actions;

export default unReadCounterSlice.reducer;
export const unReadCounter = (state) => state.unReadCounter;
