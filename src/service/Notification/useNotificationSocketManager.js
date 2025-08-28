import { useEffect, useRef, useCallback } from "react";
import {
  connectTONotificationSocket,
  onEmitNotificationSocket,
  disconnectNotificationSocket,
} from "./notificationSocket";
import { SOCKET_SERVER2 } from "../config";
import { useDispatch } from "react-redux";
import {
  startUserRegisterToNotification,
  userRegisterToNotificationFail,
  userRegisterToNotificationSuccess,
} from "../../store/notificstion/notificationUserRegister";

export const useNotificationSocketManager = (userInfo) => {
  const isConnecting = useRef(false);
  const reconnectAttempts = useRef(0);
  const reconnectTimer = useRef(null);
  const socketInitialized = useRef(false);
  const maxReconnectAttempts = 3;
  const lastAttemptTime = useRef(0);
  const COOLDOWN_PERIOD = 30000;
  const dispatch = useDispatch();

  const clearReconnectTimer = useCallback(() => {
    if (reconnectTimer.current) {
      clearTimeout(reconnectTimer.current);
      reconnectTimer.current = null;
    }
  }, []);

  const canAttemptReconnect = useCallback(() => {
    const now = Date.now();
    if (now - lastAttemptTime.current >= COOLDOWN_PERIOD) {
      reconnectAttempts.current = 0;
    }
    return reconnectAttempts.current < maxReconnectAttempts;
  }, []);

  const handleDisconnect = useCallback(
    (reason) => {
      console.log(`Socket disconnected: ${reason}`);
      socketInitialized.current = false;

      // Only attempt reconnect for specific reasons and if profile exists
      if (
        !["transport close", "ping timeout"].includes(reason) ||
        !userInfo?._id
      ) {
        return;
      }

      if (canAttemptReconnect()) {
        reconnectAttempts.current++;
        const delay = Math.min(
          2000 * Math.pow(2, reconnectAttempts.current - 1),
          10000
        );
        lastAttemptTime.current = Date.now();

        clearReconnectTimer();
        console.log(
          `Scheduling reconnect attempt ${reconnectAttempts.current}/${maxReconnectAttempts}`
        );

        reconnectTimer.current = setTimeout(() => {
          if (!socketInitialized.current) {
            isConnecting.current = false;
            initializeSocket();
          }
        }, delay);
      } else {
        console.log(
          "Max reconnection attempts reached. Please refresh the page."
        );
      }
    },
    [userInfo?._id, canAttemptReconnect, clearReconnectTimer]
  );

  const registerUser = useCallback(
    async (socket) => {
      if (!userInfo?._id || !socket?.connected) return false;
      dispatch(startUserRegisterToNotification());
      try {
        await onEmitNotificationSocket({
          event: "register-user",
          data: userInfo._id,
        });
        console.log("User registered successfully");
        socketInitialized.current = true;
        dispatch(userRegisterToNotificationSuccess());
        return true;
      } catch (error) {
        console.error("Failed to register user:", error);
        socketInitialized.current = false;
        dispatch(userRegisterToNotificationFail());
        return false;
      }
    },
    [dispatch, userInfo]
  );

  const initializeSocket = useCallback(async () => {
    if (!userInfo?._id || isConnecting.current || socketInitialized.current) {
      return;
    }

    try {
      isConnecting.current = true;
      const socket = await connectTONotificationSocket(SOCKET_SERVER2);

      if (socket?.connected) {
        const registered = await registerUser(socket);
        if (registered) {
          reconnectAttempts.current = 0;
          socket.removeAllListeners("disconnect");
          socket.on("disconnect", handleDisconnect);
        }
      }
    } catch (error) {
      console.error("Socket initialization failed:", error);
      socketInitialized.current = false;
    } finally {
      isConnecting.current = false;
    }
  }, [userInfo, registerUser, handleDisconnect]);

  // Initialize socket when userInfo becomes available
  useEffect(() => {
    if (userInfo?._id && !socketInitialized.current && !isConnecting.current) {
      reconnectAttempts.current = 0;
      lastAttemptTime.current = 0;
      initializeSocket();
    }

    return () => {
      clearReconnectTimer();
      socketInitialized.current = false;
      disconnectNotificationSocket();
    };
  }, [userInfo?._id, clearReconnectTimer, initializeSocket]);
};
