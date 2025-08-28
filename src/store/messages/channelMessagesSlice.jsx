import { createSlice } from "@reduxjs/toolkit";

const channelMessagesSlice = createSlice({
  name: "channel-messages",
  initialState: {
    messagesData: null,
    messageLoading: false,
    error: null,
    loadingHistory: false,
    uniqueCountIds: [],
  },
  reducers: {
    startLoadingHistory: (state) => {
      state.loadingHistory = true;
      state.error = null;
    },
    fetchChannelMessagesStart: (state) => {
      state.messageLoading = true;
      state.error = null;
    },
    fetchChannelMessagesSuccess: (state, action) => {
      state.messageLoading = false;
      const isChannelIdExists =
        state.messagesData?.channelId === action.payload.channelId;

      if (isChannelIdExists) {
        const existingMessageIds = new Set(
          state.messagesData.messages.map((msg) => msg._id)
        );
        const newMessages = action.payload.messages.filter(
          (msg) => !existingMessageIds.has(msg._id)
        );

        state.messagesData.hasMore = action.payload.hasMore;
        state.messagesData.messages = [
          ...newMessages,
          ...state.messagesData.messages,
        ];
      } else {
        state.messagesData = action.payload;
      }

      state.loadingHistory = false;
    },
    fetchChannelMessagesFailure: (state, action) => {
      state.messageLoading = false;
      state.error = action.payload;
    },
    clearChannelMessages: (state) => {
      state.messagesData = null;
    },
    addChannelNewMessage: (state, action) => {
      if (!state.messagesData?.messages) {
        state.messagesData.messages = [];
      }
      state.messagesData.messages.push(action.payload);
    },
    deletedChannelMessage: (state, action) => {
      const { messageId } = action.payload;
      if (!state.messagesData?.messages) {
        state.messagesData.messages = [];
      } else {
        state.messagesData.messages = state.messagesData.messages.filter(
          (message) => message._id !== messageId
        );
      }
    },
    updatedChannelMessage: (state, action) => {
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
    increasedThreadCount: (state, action) => {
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
    resetChannelMessages: (state) => {
      state.messagesData = null;
      state.messageLoading = null;
      state.error = null;
      state.loadingHistory = false;
    },

    addChannelNewReaction: (state, action) => {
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

    removeChannelNewReaction: (state, action) => {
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
  fetchChannelMessagesStart,
  fetchChannelMessagesSuccess,
  fetchChannelMessagesFailure,
  clearChannelMessages,
  addChannelNewMessage,
  deletedChannelMessage,
  updatedChannelMessage,
  resetChannelMessages,
  startLoadingHistory,
  addChannelNewReaction,
  removeChannelNewReaction,
  increasedThreadCount,
} = channelMessagesSlice.actions;

export default channelMessagesSlice.reducer;
export const channelMessages = (state) => state.channelMessages;
