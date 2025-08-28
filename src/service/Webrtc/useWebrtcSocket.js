import { useEffect } from "react";
import { getHuddleSocket } from "../Huddle/huddleSocket";
import { SOCKET_EVENTS } from "../config";

export function useWebrtcSocket({
  onSignalOffer,
  onSignalAnswer,
  onSignalCandidate,
}) {
  const socket = getHuddleSocket();

  useEffect(() => {
    if (!socket || !socket.connected) return;

    // Listen for signaling events
    socket.on(SOCKET_EVENTS.RECEIVER.HUDDLE_OFFER_RECEIVED, onSignalOffer);
    socket.on(SOCKET_EVENTS.RECEIVER.HUDDLE_ANSWER_RECEIVED, onSignalAnswer);
    socket.on(
      SOCKET_EVENTS.RECEIVER.HUDDLE_ICE_CANDIDATE_RECEIVED,
      onSignalCandidate
    );

    return () => {
      socket.off(SOCKET_EVENTS.RECEIVER.HUDDLE_OFFER_RECEIVED, onSignalOffer);
      socket.off(SOCKET_EVENTS.RECEIVER.HUDDLE_ANSWER_RECEIVED, onSignalAnswer);
      socket.off(
        SOCKET_EVENTS.RECEIVER.HUDDLE_ICE_CANDIDATE_RECEIVED,
        onSignalCandidate
      );
    };
  }, [socket, onSignalOffer, onSignalAnswer, onSignalCandidate]);

  return {};
}
