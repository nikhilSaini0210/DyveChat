// LOCAL SERVER
export const LOCAL_SERVER = import.meta.env.VITE_API_URL;
export const SOCKET_SERVER = import.meta.env.VITE_SOCKET_URL;
export const SOCKET_SERVER2 = import.meta.env.VITE_SOCKET_URL2;
export const SOCKET_SERVER3 = import.meta.env.VITE_SOCKET_URL3;

export const SECRET_KEY = import.meta.env.VITE_ENCRYPTION_KEY;

// API ENDPOINTS
export const API_ENDPOINTS = {
  //Users
  MAGIC_LOGIN: "/user/auth/magic",
  MAGIC_LOGIN_VERIFY: "/user/auth/magic/verify",
  LOGIN: "/user/auth/login",
  REGISTER: "/user/auth/register",
  LOGOUT: "/user/auth/logout",
  PROFILE: "/user/profile",
  //Workspace
  WORKSPACE: "/workspace",
  PENDING_INVITES: "/workspace/user/pending", //Remaning to itergrate
  SEND_INVITE: "/workspace/invite",
  GET_INVITER: "/workspace/user/token",
  // Channels
  CHANNEL: "/channel",
  USER: "/user",
  TYPE: "/type",
  NAME: "/name",
  ARCHIVE: "/archive",
  UNARCHIVE: "/unarchive",
  MY_CAHNNEL: "/channel/me",
  //Channel Memebers
  GET_ALL_CHANNEL_MEMBERS: "/channel/members",
  // Messages
  GET_ALL_DM_CONVERSATION: "/message/dm/conversations",
  SPECFICE_DMS: "/message/dm/messages",
};

// Local Storage Keys
export const LOCAL_STORAGE_KEYS = {
  USER_INFO: "user_info",
  WORKSPACE_INFO: "workspace_info",
  CHANNEL_IDS: "channel-ids",
  DM_CRE: "dm-cre",
  CHANNEL_CRE: "channel-cre",
};

// Cookies Keys
export const COOKIES_KEYS = {
  ACCESS_TOKEN: "accessToken",
  ACCEPT_INVITE: "accept-invite",
  EMAIL_INVITED: "email-invited",
  EMAIL_INVITED_VALUE: "email-invitation",
};

export const SOCKET_EVENTS = {
  // Emitter Events
  EMITTER: {
    // User Events
    REGISTER_USER: "register-user",

    // DM Events
    JOIN_DM: "join-dm",
    DM_OPEN: "dm-opened",
    DM_CLOSED: "dm-closed",
    DIRECT_MESSAGE: "direct-message",
    FETCH_OLD_MESSAGES: "fetch-messages",
    RESET_DM_UNREAD_COUNT: "reset-dm-unread-count",

    // Typing Events
    TYPING_START: "typing-start",
    TYPING_STOP: "typing-stop",
    CHANNEL_TYPING_START: "channel-typing-start",
    CHANNEL_TYPING_STOP: "channel-typing-stop",

    // Channel Events
    JOIN_CHANNEL: "join-channel",
    CHANNEL_MESSAGE: "channel-message",
    FETCH_CHANNEL_MESSAGES: "fetch-channel-messages",
    RESET_CHANNEL_UNREAD_COUNT: "reset-unread-count",

    // Message Management
    UPDATE_MESSAGE: "update-message",
    DELETE_MESSAGE: "delete-message",

    // Reactions
    ADD_REACTION: "add-reaction",
    REMOVE_REACTION: "remove-reaction",

    // File Uploads
    FILE_UPLOAD: "file-upload",

    // HUDDLE
    HUDDLE_START: "huddle:start",
    HUDDLE_USER_JOIN: "huddle:user:join",
    HUDDLE_LEAVE: "huddle:leave",
    HUDDLE_DECLINE: "huddle:decline",
    HUDDLE_TOGGLE_MEDIA: "huddle:media:toggle",
    // VIDEO PEERING
    HUDDLE_OFFER: "huddle:offer",
    HUDDLE_ANSWER: "huddle:answer",
    HUDDLE_ICE_CANDIDATE: "huddle:ice-candidate",
    // SCREEN SHARING
    HUDDLE_SCREEN_TOGGLE: "huddle:screen:toggle",

    // CHANNEL THREADS MESSAGES EVENTS
    THREAD_REPLY: "thread-reply",
  },

  // Receiver Events
  RECEIVER: {
    // DM Events
    NEW_DIRECT_MESSAGE: "new-direct-message",
    MESSAGE_ERROR: "message-error",
    OLD_MESSAGES: "old-messages",
    DM_READ_RECEIPT: "dm-read-receipt",
    DM_UNREAD_COUNT: "dm-unread-updated",
    DM_UNREAD_COUNT_RESET: "dm-unread-count-reset",

    // Common Event for channel and DM
    MESSAGE_SENT: "message-sent",

    // Typing Events
    USER_TYPING: "user-typing",
    CHANNEL_USER_TYPING: "channel-user-typing",

    // Channel Events
    CHANNEL_JOINED: "channel-joined",
    CHANNEL_ERROR: "channel-error",
    NEW_CHANNEL_MESSAGE: "new-channel-message",
    OLD_CHANNEL_MESSAGES: "old-channel-messages",
    CHANNEL_UNREAD_COUNT: "channel-unread-updated",
    UNREAD_COUNT_RESET: "unread-count-reset",

    // Message Management
    MESSAGE_UPDATED: "message-updated",
    MESSAGE_DELETED: "message-deleted",

    // Reactions
    REACTION_ADDED: "reaction-added",
    REACTION_REMOVED: "reaction-removed",

    //Notifications
    NOTIFICATION: "notification",
    INITIAL_NOTIFICATION: "initial-notifications",
    DEFAULT_NOTIFICATION: "default-notifications",
    CHANNEL_MEMBER_REMOVED: "channel.member.removed",
    WORKSPACE_MEMBER_JOINED: "workspace.member.joined",

    // HUDDLE
    HUDDLE_STARTED: "huddle:started",
    HUDDLE_USER_JOINED: "huddle:user:joined",
    HUDDLE_USER_LEFT: "huddle:user:left",
    HUDDLE_MEDIA_CHANGED: "huddle:media:changed",
    HUDDLE_USER_DECLINE: "huddle:user:decline",

    // VIDEO PEERING
    HUDDLE_OFFER_RECEIVED: "huddle:offered",
    HUDDLE_ANSWER_RECEIVED: "huddle:answered",
    HUDDLE_ICE_CANDIDATE_RECEIVED: "huddle:ice-candidated",
    // SCREEN SHARING
    HUDDLE_SCREEN_CHANGED: "huddle:screen:changed",
    HUDDLE_ENDED: "huddle:ended",
    //THREADS
    NEW_THREAD_REPLY: "new-thread-reply",
  },
};

export const NOTIFICATION_TYPE = {
  CHANNEL_ADDED: "channel_added",
  CHANNEL_REMOVED: "channel_removed",
  WORKSPACE_REMOVED: "workspace_removed",
};
