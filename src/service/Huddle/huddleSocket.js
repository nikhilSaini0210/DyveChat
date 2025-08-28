// socket.js
import { io } from "socket.io-client";
import Cookies from "js-cookie";
import { COOKIES_KEYS, SOCKET_SERVER2 } from "../config";

let socket = null;
let connectionTimeout = null;
let connectionAttempts = 0;

const MAX_ATTEMPTS = 5;
const BASE_DELAY = 3000;
const CONNECTION_TIMEOUT = 20000;

export const connectToHuddleSocket = async (url) => {
  if (socket?.connected) {
    console.log("Socket already connected ✅");
    return socket;
  }

  return new Promise((resolve, reject) => {
    try {
      clearTimeouts();
      cleanup();

      const token = Cookies.get(COOKIES_KEYS.ACCESS_TOKEN);
      if (!token) {
        return reject(new Error("Missing auth token"));
      }

      console.log("Connecting with token:", token);

      socket = io(url, {
        transports: ["websocket"],
        auth: { token },
        reconnection: true,
        reconnectionAttempts: MAX_ATTEMPTS,
        reconnectionDelay: BASE_DELAY,
        reconnectionDelayMax: 10000,
        timeout: CONNECTION_TIMEOUT,
        withCredentials: true,
        upgrade: false,
      });

      socket.on("connect", () => {
        clearTimeouts();
        connectionAttempts = 0;
        console.log("✅ Socket connected with ID:", socket.id);
        resolve(socket);
      });

      socket.io.on("reconnect", (attempt) => {
        console.log(`🔁 Socket reconnected after ${attempt} attempts`);
        connectionAttempts = 0;
      });

      socket.io.on("reconnect_attempt", (attempt) => {
        console.log(`⏳ Attempting reconnect (${attempt})...`);
      });

      socket.io.on("reconnect_failed", () => {
        console.error("❌ Reconnect failed");
        cleanup();
        reject(new Error("Reconnect failed"));
      });

      socket.on("disconnect", (reason) => {
        console.warn("📴 Socket disconnected:", reason);
        clearTimeouts();

        if (reason === "io server disconnect") {
          console.error("❌ Server forcefully disconnected the client");
          cleanup();
          reject(new Error("Server disconnected"));
        }
      });

      socket.on("connect_error", (error) => {
        console.error("❌ Connection error:", error.message);
        connectionAttempts++;
        if (connectionAttempts >= MAX_ATTEMPTS) {
          cleanup();
          reject(error);
        }
      });

      socket.on("error", (err) => {
        console.error("🔴 Socket error:", err);
      });

      // Optional: debug ping/pong
      socket.on("ping", () => console.log("→ ping"));
      socket.on("pong", (latency) => console.log("← pong", latency));

      connectionTimeout = setTimeout(() => {
        if (!socket?.connected) {
          console.error("⏳ Initial connection timeout");
          cleanup();
          reject(new Error("Connection timeout"));
        }
      }, CONNECTION_TIMEOUT);

      socket.connect();
    } catch (error) {
      console.error("🚨 Socket initialization error:", error);
      cleanup();
      reject(error);
    }
  });
};

const clearTimeouts = () => {
  if (connectionTimeout) {
    clearTimeout(connectionTimeout);
    connectionTimeout = null;
  }
};

const cleanup = () => {
  clearTimeouts();
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
  connectionAttempts = 0;
};

export const disconnectHuddleSocket = () => {
  cleanup();
};

export const getHuddleSocket = () => socket;

export const isHuddleSocketConnected = () => socket?.connected || false;

export const onEmitHuddleSocket = async ({ event, data }) => {
  if (!socket?.connected) {
    throw new Error("Socket not connected");
  }

  return new Promise((resolve, reject) => {
    try {
      socket.emit(event, data);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

export const on = async (event, cb) => {
  if (!socket?.connected) {
    throw new Error("Socket not connected");
  }

  return new Promise((resolve, reject) => {
    try {
      socket.on(event, cb);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

export const emit = async (event, data) => {
  if (!socket?.connected) {
    throw new Error("Socket not connected");
  }

  return new Promise((resolve, reject) => {
    try {
      socket.emit(event, data);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};

export const off = async (event) => {
  if (!socket?.connected) {
    throw new Error("Socket not connected");
  }

  return new Promise((resolve, reject) => {
    try {
      socket.off(event);
      resolve();
    } catch (error) {
      reject(error);
    }
  });
};
