import { createSlice } from "@reduxjs/toolkit";

const oldMessagesSlice = createSlice({
  name: "old-messages",
  initialState: {
    messagesData: null,
    messageLoading: false,
    error: null,
    loadingHistory: false,
    newMsgDm: false,
    uniqueCountIds: [],
  },
  reducers: {
    fetchMessagesStart: (state) => {
      state.messageLoading = true;
      state.error = null;
    },
    startLoadingHistory: (state) => {
      state.loadingHistory = true;
      state.error = null;
    },
    fetchMessagesSuccess: (state, action) => {
      state.messageLoading = false;
      const isDmIdExists = state.messagesData?.dmId === action.payload.dmId;

      if (isDmIdExists) {
        const existingMessageIds = new Set(
          state.messagesData.messages.map((msg) => msg._id)
        );
        const newMessages = action.payload.messages.filter(
          (msg) => !existingMessageIds.has(msg._id)
        );

        state.newMsgDm = false;

        state.messagesData.hasMore = action.payload.hasMore;
        state.messagesData.messages = [
          ...newMessages,
          ...state.messagesData.messages,
        ];
      } else {
        state.newMsgDm = true;
        state.messagesData = action.payload;
      }

      state.loadingHistory = false;
    },
    fetchMessagesFailure: (state, action) => {
      state.messageLoading = false;
      state.error = action.payload;
    },
    clearMessages: (state) => {
      state.messagesData = null;
    },
    addNewMessage: (state, action) => {
      if (!state.messagesData?.messages) {
        state.messagesData = { messages: [] };
      }

      // Check if message with same ID already exists
      const messageExists = state.messagesData.messages.some(
        (message) => message._id === action.payload._id
      );

      // Only push if message doesn't exist
      if (!messageExists) {
        state.messagesData.messages.push(action.payload);
      }
    },
    increasedDmThreadCount: (state, action) => {
      if (!state.messagesData?.messages) return;
      const message = state.messagesData.messages.find(
        (msg) => msg._id === action.payload.message.replyTo
      );
      if (message) {
        if (state.uniqueCountIds.includes(action.payload?.message?._id)) return;
        state.uniqueCountIds.push(action.payload?.message?._id);

        message.threadReplyCount = Number(message.threadReplyCount) || 0;
        message.threadReplyCount += 1;
      }
    },
    deletedMessage: (state, action) => {
      const { messageId } = action.payload;
      if (!state.messagesData?.messages) {
        state.messagesData.messages = [];
      } else {
        state.messagesData.messages = state.messagesData.messages.filter(
          (message) => message._id !== messageId
        );
      }
    },
    updatedMessage: (state, action) => {
      const updatedMsg = action.payload;

      if (!state.messagesData?.messages) {
        state.messagesData = { messages: [] };
      } else {
        const index = state.messagesData.messages.findIndex(
          (msg) => msg._id === updatedMsg?.message?._id
        );

        if (index !== -1) {
          state.messagesData.messages[index] = updatedMsg?.message;
        }
      }
    },
    resetOldMessages: (state) => {
      state.messagesData = null;
      state.messageLoading = false;
      state.error = null;
    },
    addDmNewReaction: (state, action) => {
      const { reactionData } = action.payload;

      if (!state.messagesData?.messages) {
        state.messagesData = { messages: [] };
      }
      const messageIndex = state.messagesData.messages.findIndex(
        (msg) => msg._id === reactionData?.messageId
      );
      if (messageIndex !== -1) {
        const message = state.messagesData.messages[messageIndex];
        message.reactions = reactionData.reactions;
      }
    },

    removeDmNewReaction: (state, action) => {
      const { reactionData } = action.payload;

      if (!state.messagesData?.messages) {
        state.messagesData = { messages: [] };
      }
      const messageIndex = state.messagesData.messages.findIndex(
        (msg) => msg._id === reactionData?.messageId
      );
      if (messageIndex !== -1) {
        const message = state.messagesData.messages[messageIndex];
        message.reactions = reactionData.reactions;
      }
    },
  },
});

export const {
  fetchMessagesStart,
  fetchMessagesSuccess,
  fetchMessagesFailure,
  clearMessages,
  addNewMessage,
  deletedMessage,
  updatedMessage,
  resetOldMessages,
  startLoadingHistory,
  addDmNewReaction,
  removeDmNewReaction,
  increasedDmThreadCount,
} = oldMessagesSlice.actions;

export default oldMessagesSlice.reducer;
export const oldMessages = (state) => state.oldMessages;
