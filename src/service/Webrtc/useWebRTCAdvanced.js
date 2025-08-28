import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState, useCallback, useMemo } from "react";
import { SOCKET_EVENTS } from "../config";
import {
  liveHuddleStore,
  // setStreamURL,
  toggle,
} from "../../store/huddle/liveHuddleSlice";
import { emit, off, on } from "../Huddle/huddleSocket";
import { peerConstraints } from "../../utilis/webrtcConstraints";
import { workspaceProfile } from "../../store/workspaceProfile/slice";

export const useWebRTCAdvanced = () => {
  const { participants, huddleId, micOn, videoOn, preParticipants } =
    useSelector(liveHuddleStore);
  const { workspaceProfileInfo } = useSelector(workspaceProfile);
  // const [streamURL, setStreamURL] = useState([]);

  const dispatch = useDispatch();

  const [localStream, setLocalStream] = useState(null);
  const peerConnections = useRef(new Map());
  const pendingCandidates = useRef(new Map());
  const remoteStreamsRef = useRef({});
  const [, forceUpdate] = useState(0);
  const connectedPeers = useRef(new Set());
  // Add ref to track if stream is being initialized
  const streamInitializing = useRef(false);

  const participantIds = useMemo(
    () =>
      participants
        ?.map((p) => p.userId)
        .sort()
        .join(",") || "",
    [participants]
  );

  const startLocalStream = async () => {
    if (streamInitializing.current || localStream) {
      return;
    }

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: videoOn,
        audio: micOn,
      });
      setLocalStream(mediaStream);
    } catch (error) {
      console.log("Error starting local stream", error);
    } finally {
      streamInitializing.current = false;
    }
  };

  const createPeerConnectionJoinner = async (sender, offer, receiver) => {
    const peerConnection = new RTCPeerConnection(peerConnections);
    peerConnections.current.set(sender, peerConnection);

    console.log(
      "createPeerConnectionJoinner sender:",
      sender,
      "receiver:",
      receiver
    );

    peerConnection.onicecandidate = async (event) => {
      if (event.candidate) {
        await emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
          huddleId,
          sender: receiver,
          receiver: sender,
          candidate: event.candidate,
        });
      }
    };

    peerConnection.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        console.log("Received remote track from:", sender);
        const remoteStream = new MediaStream();
        event.streams[0].getTracks().forEach((track) => {
          remoteStream.addTrack(track);
        });
        if (remoteStreamsRef.current) {
          remoteStreamsRef.current[sender] = remoteStream;
          forceUpdate((n) => n + 1);
        }
      }
    };

    peerConnection.onconnectionstatechange = () => {
      console.log(
        `Connection state for ${sender}: ${peerConnection.connectionState}`
      );
    };
    peerConnection.onsignalingstatechange = () => {
      console.log(
        `Signaling state for ${sender}: ${peerConnection.signalingState}`
      );
    };

    try {
      await peerConnection.setRemoteDescription(
        new RTCSessionDescription(offer)
      );
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      emit(SOCKET_EVENTS.EMITTER.HUDDLE_ANSWER, {
        huddleId,
        sender: receiver,
        receiver: sender,
        answer: answer,
      });
    } catch (error) {
      console.error("Error setting remote description:", error);
    }
  };

  const establishPeerConnection = async () => {
    // Process participants sequentially to avoid race conditions
    for (const streamUser of participants || []) {
      if (streamUser?.userId !== workspaceProfileInfo?.userId) {
        try {
          await createPeerConnectionSender(streamUser);
        } catch (error) {
          console.error(
            `Failed to create connection for ${streamUser?.userId}:`,
            error
          );
        }
      }
    }
  };

  const createPeerConnectionSender = async (streamUser) => {
    if (connectedPeers.current.has(streamUser?.userId)) {
      console.log(`Already connected to ${streamUser?.userId}, skipping...`);
      return;
    }

    connectedPeers.current.add(streamUser?.userId);
    console.log("sdjfkfadjgkdfgjfgf------------kgggdfg-------");
    const peerConnection = new RTCPeerConnection(peerConstraints);
    peerConnections.current.set(streamUser?.userId, peerConnection);

    // console.log("camera on-----------------");

    if (localStream && localStream.getTracks().length > 0) {
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });
    } else {
      console.log("No valid tracks in the local stream.");
    }
    // console.log("createPeerConnectionSender sender:", workspaceProfileInfo?.userId, "receiver:", streamUser?.userId);
    peerConnection.onicecandidate = async (event) => {
      if (event.candidate) {
        await emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
          huddleId,
          sender: workspaceProfileInfo?.userId,
          receiver: streamUser?.userId,
          candidate: event.candidate,
        });
      }
    };

    peerConnection.onconnectionstatechange = () => {
      console.log(
        `Connection state for ${streamUser?.userId}: ${peerConnection.connectionState}`
      );
    };
    peerConnection.onsignalingstatechange = () => {
      console.log(
        `Signaling state for ${streamUser?.userId}: ${peerConnection.signalingState}`
      );
    };

    const offerDescription = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offerDescription);
    await emit(SOCKET_EVENTS.EMITTER.HUDDLE_OFFER, {
      huddleId,
      sender: workspaceProfileInfo?.userId,
      receiver: streamUser?.userId,
      offer: offerDescription,
    });
  };

  const joiningStream = async () => {
    await establishPeerConnection();
  };

  useEffect(() => {
    if (localStream && participants?.length > 0) {
      joiningStream();
    }
  }, [localStream, participants]);

  useEffect(() => {
    if (
      huddleId &&
      !localStream &&
      !streamInitializing.current &&
      (videoOn || micOn)
    ) {
      startLocalStream();
    }

    // Cleanup function - don't set remoteStreamsRef.current to null
    return () => {
      if (localStream) {
        localStream.getTracks().forEach((track) => track.stop());
      }
      // Clear the remoteStreamsRef object instead of setting to null
      if (remoteStreamsRef.current) {
        Object.keys(remoteStreamsRef.current).forEach((key) => {
          delete remoteStreamsRef.current[key];
        });
      }
    };
  }, [huddleId, localStream, videoOn, micOn]);

  const handleReceivedOffer = useCallback(
    async ({ sender, receiver, offer }) => {
      console.log("handleReceivedOffer sender:", sender, "receiver:", receiver);
      //   if (sender === workspaceProfileInfo?.userId) return;
      await createPeerConnectionJoinner(sender, offer, receiver);
    },
    []
  );

  const handleReceivedAnswer = useCallback(
    async ({ sender, receiver, answer }) => {
      console.log(
        "ANSWER RECEIVED sender recOf:",
        sender,
        "receiver sendOdd:",
        receiver
      );
      //   if (sender !== workspaceProfileInfo?.userId) return;
      await handleSignalingData({ type: "answer", answer, receiver: sender });
    },
    []
  );

  const handleReceiveIceCandidate = useCallback(
    async ({ sender, receiver, candidate }) => {
      console.log(
        "handleReceiveIceCandidate sender:",
        sender,
        "receiver:",
        receiver
      );
      //   if (sender !== workspaceProfileInfo?.userId) return;
      await handleSignalingData({
        type: "icecandidate",
        receiver: sender,
        candidate,
      });
    },
    []
  );

  const handleSignalingData = async (data) => {
    const { type, reciever, answer, candidate } = data;
    switch (type) {
      case "answer":
        if (peerConnections.current[reciever]) {
          const pc = peerConnections.current[reciever];
          if (pc && answer && answer.type && answer.sdp) {
            await pc.setRemoteDescription(new RTCSessionDescription(answer));
            // Add any pending candidates
            if (peerConnections.current[reciever]) {
              for (const c of peerConnections.current[reciever]) {
                await pc.addIceCandidate(new RTCIceCandidate(c));
              }
              delete peerConnections.current[reciever];
            }
          } else {
            console.error("Invalid answer received:", answer);
          }
        }
        break;

      case "icecandidate":
        if (peerConnections.current[reciever]) {
          const pc = peerConnections.current[reciever];
          if (candidate) {
            if (pc.remoteDescription && pc.remoteDescription.type) {
              await pc.addIceCandidate(new RTCIceCandidate(candidate));
            } else {
              // Buffer candidate
              if (!pendingCandidates.current[reciever]) {
                pendingCandidates.current[reciever] = [];
              }
              pendingCandidates.current[reciever].push(candidate);
            }
          }
        }
        break;

      default:
        break;
    }
  };

  useEffect(() => {
    if (huddleId) {
      on(
        SOCKET_EVENTS.RECEIVER.HUDDLE_ICE_CANDIDATE_RECEIVED,
        handleReceiveIceCandidate
      );
      on(SOCKET_EVENTS.RECEIVER.HUDDLE_OFFER_RECEIVED, handleReceivedOffer);
      on(SOCKET_EVENTS.RECEIVER.HUDDLE_ANSWER_RECEIVED, handleReceivedAnswer);

      // const peerConnectionsSnapshot = peerConnections.current;
      return () => {
        if (localStream) {
          localStream?.getTracks()?.forEach((track) => track.stop());
        }

        peerConnections.current.forEach((pc) => pc.close());
        peerConnections.current.clear();

        if (remoteStreamsRef.current) {
          Object.keys(remoteStreamsRef.current).forEach((key) => {
            delete remoteStreamsRef.current[key];
          });
        }
        pendingCandidates.current.clear();

        off(SOCKET_EVENTS.RECEIVER.HUDDLE_ICE_CANDIDATE_RECEIVED);
        off(SOCKET_EVENTS.RECEIVER.HUDDLE_OFFER_RECEIVED);
        off(SOCKET_EVENTS.RECEIVER.HUDDLE_ANSWER_RECEIVED);
        // off(SOCKET_EVENTS.RECEIVER.HUDDLE_USER_LEFT);
        // off(SOCKET_EVENTS.RECEIVER.HUDDLE_USER_JOINED);
      };
    }
  }, [
    handleReceiveIceCandidate,
    handleReceivedAnswer,
    handleReceivedOffer,
    huddleId,
    localStream,
  ]);

  const toggleMic = async () => {
    if (localStream) {
      localStream?.getAudioTracks().forEach((track) => {
        micOn ? (track.enabled = false) : (track.enabled = true);
      });
    }
    dispatch(toggle({ type: "mic", enabled: !micOn }));
    await emit(SOCKET_EVENTS.EMITTER.HUDDLE_TOGGLE_MEDIA, {
      huddleId: huddleId,
      members: preParticipants,
      userId: workspaceProfileInfo?.userId,
      userDisplay: workspaceProfileInfo?.userDisplay,
      type: "audio",
      enabled: micOn,
    });
  };

  const toggleVideo = async () => {
    const newVideoState = !videoOn;
    if (localStream) {
      console.log("======================");
      localStream.getVideoTracks().forEach((track) => {
        track.enabled = newVideoState;
      });
    }
    dispatch(toggle({ type: "video", enabled: newVideoState }));
    await emit(SOCKET_EVENTS.EMITTER.HUDDLE_TOGGLE_MEDIA, {
      huddleId: huddleId,
      members: preParticipants,
      userId: workspaceProfileInfo?.userId,
      userDisplay: workspaceProfileInfo?.userDisplay,
      type: "video",
      enabled: newVideoState,
    });
  };

  const switchCamera = () => {
    if (localStream) {
      localStream?.getVideoTracks().forEach((track) => {
        track._switchCamera();
      });
    }
  };

  return {
    localStream,
    remoteStreamsRef,
    toggleMic,
    toggleVideo,
    switchCamera,
  };
};
