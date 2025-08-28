import { useRef } from "react";
import { onEmitHuddleSocket } from "../Huddle/huddleSocket";
import { SOCKET_EVENTS } from "../config";
const configuration = {
  iceServers: [
    {
      url: "stun:global.stun.twilio.com:3478",
      urls: "stun:global.stun.twilio.com:3478",
    },
  ],
};

export function useWebrtcPeer() {
  const peerConnectionsRef = useRef({});
  const pendingCandidatesRef = useRef({});

  const createPeerConnectionSender = async (myStream, joinnerId) => {
    const pc = new RTCPeerConnection(configuration);
    peerConnectionsRef.current[joinnerId] = pc;

    if (myStream && myStream.getTracks().length > 0) {
      myStream.getTracks().forEach((track) => {
        pc.addTrack(track, myStream);
      });
    } else {
      console.log("No valid tracks in the local stream.");
    }

    pc.onicecandidate = async (event) => {
      if (event.candidate) {
        await onEmitHuddleSocket({
          event: SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE,
          data: {
            candidate: event.candidate,
            to: joinnerId,
          },
        });
      }
    };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    await onEmitHuddleSocket({
      event: SOCKET_EVENTS.EMITTER.HUDDLE_OFFER,
      data: {
        offer,
        to: joinnerId,
      },
    });
  };

  const createPeerConnectionJoinner = async (
    creatorId,
    offer,
    senderId,
    setRemoteStreams
  ) => {
    const pc = new RTCPeerConnection(configuration);
    peerConnectionsRef.current[creatorId] = pc;
    // const pc = new RTCPeerConnection(configuration);
    // this.peerConnections[creatorId] = new RTCPeerConnection(configuration);
    // const pcArray[1] = pc;

    pc.onicecandidate = async (event) => {
      if (event.candidate) {
        // socketManager.onSendIceCandidate(
        //   event.candidate,
        //   creatorId,
        //   subRoom,
        //   liveRoom
        // );
        await onEmitHuddleSocket({
          event: SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE,
          data: {
            candidate: event.candidate,
            to: creatorId,
          },
        });
      }
    };

    pc.ontrack = (event) => {
      // TODO - implement logger and analyse
      if (event.streams && event.streams[0]) {
        const newStreamInfo = {
          stream: event.streams[0],
          senderId: creatorId,
        };

        setRemoteStreams((prevStreams) => {
          const streamExists = prevStreams.some(
            (streamInfo) => streamInfo.creatorId === newStreamInfo.creatorId
          );
          if (!streamExists) {
            return [...prevStreams, newStreamInfo];
          }
          return prevStreams;
        });
      }
    };

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      await onEmitHuddleSocket({
        event: SOCKET_EVENTS.EMITTER.HUDDLE_ANSWER,
        data: {
          answer,
          to: creatorId,
        },
      });
    } catch (error) {
      console.error("Error setting remote description:", error);
    }
  };

  const handleSignalingData = async (data) => {
    const { type, userId, answer, candidate } = data;

    switch (type) {
      case "answer":
        if (peerConnectionsRef.current[userId]) {
          const pc = peerConnectionsRef.current[userId];
          if (pc && answer && answer.type && answer.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
            // Add any pending candidates
            if (pendingCandidatesRef.current[userId]) {
              for (const c of pendingCandidatesRef.current[userId]) {
                await pc.addIceCandidate(new RTCIceCandidate(c));
              }
              delete pendingCandidatesRef.current[userId];
            }
          } else {
            console.error("Invalid answer received:", answer);
          }
        }
        break;

      case "icecandidate":
        if (peerConnectionsRef.current[userId]) {
          const pc = peerConnectionsRef.current[userId];
          if (candidate) {
            if (pc.remoteDescription && pc.remoteDescription.type) {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } else {
              // Buffer candidate
              if (!pendingCandidatesRef.current[userId]) {
                pendingCandidatesRef.current[userId] = [];
              }
              pendingCandidatesRef.current[userId].push(candidate);
            }
          }
        }
        break;

      default:
        break;
    }
  };

  // Close connection
  const closeWebrtc = async () => {
    if (peerConnectionsRef.current) {
      Object.values(peerConnectionsRef.current).forEach((pc) => {
        if (pc) {
          pc.getSenders?.().forEach((sender) => {
            sender.track?.stop();
          });
          pc.getReceivers?.().forEach((receiver) => {
            receiver.track?.stop();
          });
          pc.close();
        }
      });
      peerConnectionsRef.current = {};
    }
    pendingCandidatesRef.current = {};
  };

  return {
    peerConnectionsRef,
    createPeerConnectionSender,
    createPeerConnectionJoinner,
    handleSignalingData,
    closeWebrtc,
  };
}
