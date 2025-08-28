import { useCallback, useEffect } from "react";
import { useDispatch } from "react-redux";
import { getHuddleSocket } from "./huddleSocket";
import { SOCKET_EVENTS } from "../config";
import { notificationService } from "../Notification/notification";
import { showNotification } from "../Notification/notificationToast";
import {
  addHuddleSession,
  addParticipant,
  huddleJoinedStart,
  removeParticipant,
  updateParticipant,
} from "../../store/huddle/liveHuddleSlice";

export const useSocketHuddleReceiverEvents = ({ workspaceProfileInfo }) => {
  const socket = getHuddleSocket();
  const dispatch = useDispatch();

  //DONE
  const handleHuddleStarted = useCallback(
    async (data) => {
      dispatch(
        addHuddleSession({
          huddleId: data?.huddleId,
          channelId: data?.channelId,
        })
      );
      dispatch(huddleJoinedStart());
    },
    [dispatch]
  );

  //DONE
  const handleMediaChanged = useCallback(
    (data) => {
      if (data) {
        const updatedParticipant = data?.updatedHuddle?.participants?.find(
          (p) => p.userId === data?.userId
        );
        dispatch(updateParticipant(updatedParticipant));
      }
    },
    [dispatch]
  );

  //DONE
  const handleHuddleUserJoined = useCallback(
    (data) => {
      // if(workspaceProfileInfo?.userId === data?.userId) return;
      const userJoinedData = {
        huddleId: data?.huddleId,
        channelId: data?.channelId,
        participants: data?.updatedHuddle?.participants,
      };
      dispatch(addParticipant(userJoinedData));
    },
    [dispatch]
  );

  //DONE
  const handleUserDecline = useCallback((data) => {
    console.log("handleUserDecline====================>>>>>>", data);
    if (!document.hasFocus()) {
      notificationService
        .pushNotification({
          title: `${data?.userDisplay?.name} has declined the huddle`,
          body: `${data?.userDisplay?.name} has declined the huddle invitation.`,
          logo: data?.userDisplay?.avatar,
          onClick: () => {
            window.focus();
          },
        })
        .catch((error) => {
          console.error("Failed to show notification:", error);
        });
    } else {
      showNotification.success(
        `${data?.userDisplay?.name} has declined the huddle invitation.`
      );
    }
  }, []);

  //DONE
  const handleUserLeft = useCallback(
    (data) => {
      dispatch(removeParticipant({ userId: data?.userId }));
      if (!document.hasFocus()) {
        notificationService
          .pushNotification({
            title: `${data?.userDisplay?.name} has left the huddle`,
            body: "",
            logo: data?.userDisplay?.avatar,
            onClick: () => {
              window.focus();
            },
          })
          .catch((error) => {
            console.error("Failed to show notification:", error);
          });
      } else {
        showNotification.success(
          `${data?.userDisplay?.name} has left the huddle.`
        );
      }
    },
    [dispatch]
  );

  const handleHuddleEnded = useCallback((data) => {
    console.log("handleHuddleEnded:", data);
  }, []);

  useEffect(() => {
    if (!socket?.connected) {
      console.warn("Socket not connected");
      return;
    }

    const events = {
      [SOCKET_EVENTS.RECEIVER.HUDDLE_STARTED]: handleHuddleStarted,
      [SOCKET_EVENTS.RECEIVER.HUDDLE_USER_JOINED]: handleHuddleUserJoined,
      [SOCKET_EVENTS.RECEIVER.HUDDLE_MEDIA_CHANGED]: handleMediaChanged,
      [SOCKET_EVENTS.RECEIVER.HUDDLE_USER_LEFT]: handleUserLeft,
      [SOCKET_EVENTS.RECEIVER.HUDDLE_USER_DECLINE]: handleUserDecline,
      [SOCKET_EVENTS.RECEIVER.HUDDLE_ENDED]: handleHuddleEnded,
    };

    // Attach event listeners
    Object.entries(events).forEach(([event, handler]) => {
      socket.on(event, handler);
    });

    // Cleanup on unmount
    return () => {
      if (socket) {
        Object.entries(events).forEach(([event, handler]) => {
          socket.off(event, handler);
        });
      }
    };
  }, [
    handleHuddleStarted,
    handleHuddleUserJoined,
    handleMediaChanged,
    handleUserLeft,
    handleUserDecline,
    handleHuddleEnded,
    socket,
  ]);
};
