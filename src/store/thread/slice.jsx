import { createSlice } from "@reduxjs/toolkit";

const threadSlice = createSlice({
  name: "threadMessages",
  initialState: {
    threadData: null,
    loading: false,
    error: null,
  },
  reducers: {
    fetchThreadStart: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchThreadSuccess: (state, action) => {
      state.loading = false;
      state.threadData = action.payload;
    },
    fetchThreadFailure: (state, action) => {
      state.loading = false;
      state.error = action.payload;
    },
    clearThreadMessages: (state) => {
      state.threadData = null;
      state.loading = false;
      state.error = null;
    },
    addThreadNewMessage: (state, action) => {
      if (!state.threadData) {
        state.threadData = null;
      } else {
        const threadExists =
          state.threadData.parent._id === action.payload.parentId;

        if (threadExists) {
          const messageExists = state.threadData.replies.some(
            (replie) => replie._id === action.payload.message._id
          );

          // Only push if message doesn't exist
          if (!messageExists) {
            state.threadData.replies.push(action.payload.message);
          }
        }
      }
    },
  },
});

export const {
  fetchThreadStart,
  fetchThreadSuccess,
  fetchThreadFailure,
  clearThreadMessages,
  addThreadNewMessage,
} = threadSlice.actions;

export default threadSlice.reducer;
export const threadMessages = (state) => state.threadMessages;
