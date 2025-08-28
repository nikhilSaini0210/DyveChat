import { useDispatch, useSelector } from "react-redux";
import { useEffect, useRef, useState, useCallback } from "react";
import { SOCKET_EVENTS } from "../config";
import {
  liveHuddleStore,
  // setStreamURL,
  toggle,
} from "../../store/huddle/liveHuddleSlice";
import { emit, off, on } from "../Huddle/huddleSocket";
import { peerConstraints } from "../../utilis/webrtcConstraints";
import { workspaceProfile } from "../../store/workspaceProfile/slice";

export const useWebRTCs = () => {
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
  const signalingOperations = useRef(new Map());
  // Add ref to track if stream is being initialized
  const streamInitializing = useRef(false);
  const makingOffer = useRef(new Map());
  const ignoreOffer = useRef(new Map());
  const isSettingRemoteAnswerPending = useRef(new Map());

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

  // const establishPeerConnection = async () => {
  //   participants?.forEach(async (streamUser) => {
  //     if (
  //       streamUser?.userId !== workspaceProfileInfo?.userId &&
  //       !peerConnections.current.has(streamUser?.userId)
  //     ) {
  //       const peerConnection = new RTCPeerConnection(peerConstraints);
  //       peerConnections.current.set(streamUser?.userId, peerConnection);

  //       peerConnection.ontrack = (event) => {
  //         const remoteStream = new MediaStream();
  //         event.streams[0].getTracks().forEach((track) => {
  //           remoteStream.addTrack(track);
  //         });
  //         console.log("RECEVING REMOTE STREAM--", remoteStream);
  //         // const updatedParticipants = streamURL?.map((p) => {
  //         //   if (p.userId === streamUser?.userId) {
  //         //     return { ...p, streamUrl: remoteStream };
  //         //   }
  //         //   return p;
  //         // });

  //         // if (!streamURL?.some((p) => p.userId === streamUser?.userId)) {
  //         //   updatedParticipants.push({
  //         //     userId: streamUser?.userId,
  //         //     streamUrl: remoteStream,
  //         //   });
  //         // }

  //         // setStreamURL(updatedParticipants);
  //         // Check if remoteStreamsRef.current is not null before accessing
  //         if (
  //           remoteStreamsRef.current &&
  //           !remoteStreamsRef.current[streamUser?.userId]
  //         ) {
  //           remoteStreamsRef.current[streamUser?.userId] = remoteStream;
  //           forceUpdate((n) => n + 1); // Only if you need to re-render UI
  //         }
  //         // dispatch(
  //         //   setStreamURL({
  //         //     participantId: streamUser?.userId,
  //         //     streamURL: remoteStream,
  //         //   })
  //         // );
  //       };
  //       peerConnection.onicecandidate = ({ candidate }) => {
  //         if (candidate) {
  //           emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
  //             huddleId,
  //             sender: workspaceProfileInfo?.userId,
  //             receiver: streamUser?.userId,
  //             candidate,
  //           });
  //         }
  //       };

  //       // Add connection state change handler
  //       peerConnection.onconnectionstatechange = () => {
  //         console.log(
  //           `Connection state for ${streamUser?.userId}:`,
  //           peerConnection.connectionState
  //         );
  //       };

  //       localStream?.getTracks().forEach((track) => {
  //         peerConnection.addTrack(track, localStream);
  //       });

  //       try {
  //         const offerDescription = await peerConnection.createOffer();
  //         await peerConnection.setLocalDescription(offerDescription);
  //         console.log("offerDescription----------", offerDescription);
  //         emit(SOCKET_EVENTS.EMITTER.HUDDLE_OFFER, {
  //           huddleId,
  //           sender: workspaceProfileInfo?.userId,
  //           receiver: streamUser?.userId,
  //           offer: offerDescription,
  //         });
  //       } catch (error) {
  //         console.log("Error creating or sending offer:", error);
  //       }
  //     }
  //   });
  // };

  const establishPeerConnection = async () => {
    // Process participants sequentially to avoid race conditions
    for (const streamUser of participants || []) {
      if (
        streamUser?.userId !== workspaceProfileInfo?.userId &&
        !peerConnections.current.has(streamUser?.userId)
      ) {
        try {
          await createPeerConnectionForUser(streamUser);
        } catch (error) {
          console.error(
            `Failed to create connection for ${streamUser?.userId}:`,
            error
          );
        }
      }
    }
  };

 const createPeerConnectionForUser = async (streamUser) => {
  // Skip if connection already exists
  if (peerConnections.current.has(streamUser?.userId)) {
    console.log(`Connection already exists for ${streamUser?.userId}, skipping`);
    return;
  }
  const peerConnection = new RTCPeerConnection(peerConstraints);
  peerConnections.current.set(streamUser?.userId, peerConnection);
  // Set up handlers
  peerConnection.ontrack = (event) => {
    const remoteStream = new MediaStream();
    event.streams[0].getTracks().forEach((track) => {
      remoteStream.addTrack(track);
    });
    if (remoteStreamsRef.current) {
      remoteStreamsRef.current[streamUser?.userId] = remoteStream;
      forceUpdate((n) => n + 1);
    }
  };
  peerConnection.onicecandidate = ({ candidate }) => {
    if (candidate) {
      emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
        huddleId,
        sender: workspaceProfileInfo?.userId,
        receiver: streamUser?.userId,
        candidate,
      });
    }
  };
  // Add connection state logging
  peerConnection.onconnectionstatechange = () => {
    console.log(`Connection state for ${streamUser?.userId}: ${peerConnection.connectionState}`);
  };
  // Add local tracks
  if (localStream) {
    localStream.getTracks().forEach((track) => {
      peerConnection.addTrack(track, localStream);
    });
  }
  // Create and send offer
  try {
    const offer = await peerConnection.createOffer();
    await peerConnection.setLocalDescription(offer);
    emit(SOCKET_EVENTS.EMITTER.HUDDLE_OFFER, {
      huddleId,
      sender: workspaceProfileInfo?.userId,
      receiver: streamUser?.userId,
      offer: offer, // Send as JSON
    });
  } catch (error) {
    console.error(`Error creating offer for ${streamUser?.userId}:`, error);
    peerConnection.close();
    peerConnections.current.delete(streamUser?.userId);
  }
};
  // Helper to apply pending candidates
  const applyPendingCandidates = (peerConnection, userId) => {
    if (pendingCandidates.current.has(userId)) {
      const candidates = pendingCandidates.current.get(userId);
      candidates.forEach(async (candidate) => {
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error("Error adding pending ICE candidate:", err);
        }
      });
      pendingCandidates.current.delete(userId);
    }
  };

  const handleReconnection = async (userId) => {
    const pc = peerConnections.current.get(userId);
    if (pc) {
      pc.close();
      peerConnections.current.delete(userId);
    }

    // Re-establish connection
    await createPeerConnectionForUser(userId);
  };

  const monitorConnectionState = (peerConnection, userId) => {
    peerConnection.onconnectionstatechange = () => {
      const state = peerConnection.connectionState;
      console.log(`Connection state for ${userId}: ${state}`);

      if (state === "failed") {
        console.log(`Connection failed for ${userId}, attempting to reconnect`);
        handleReconnection(userId);
      } else if (state === "disconnected") {
        // Give it some time to reconnect
        setTimeout(() => {
          if (peerConnection.connectionState === "disconnected") {
            handleReconnection(userId);
          }
        }, 5000);
      }
    };
  };

  const addTracksToConnection = (peerConnection, stream) => {
    // Remove existing senders first
    peerConnection.getSenders().forEach((sender) => {
      peerConnection.removeTrack(sender);
    });

    // Add new tracks
    stream.getTracks().forEach((track) => {
      try {
        peerConnection.addTrack(track, stream);
      } catch (err) {
        console.error("Error adding track:", err);
      }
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
    console.log("OFFER RECEIVED from:", sender, "for:", receiver);
    if (receiver !== workspaceProfileInfo?.userId) return;
    try {
      // Always create a fresh connection for incoming offers
      // Close any existing connection
      const existingPc = peerConnections.current.get(sender);
      if (existingPc) {
        console.log(`Closing existing connection for ${sender}`);
        existingPc.close();
        peerConnections.current.delete(sender);
      }
      // Create new connection
      const peerConnection = new RTCPeerConnection(peerConstraints);
      peerConnections.current.set(sender, peerConnection);
      // Set up handlers BEFORE setting descriptions
      peerConnection.ontrack = (event) => {
        console.log("Received remote track from:", sender);
        const remoteStream = new MediaStream();
        event.streams[0].getTracks().forEach((track) => {
          remoteStream.addTrack(track);
        });
        if (remoteStreamsRef.current) {
          remoteStreamsRef.current[sender] = remoteStream;
          forceUpdate((n) => n + 1);
        }
      };
      peerConnection.onicecandidate = ({ candidate }) => {
        if (candidate) {
          emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
            huddleId,
            sender: receiver,
            receiver: sender,
            candidate,
          });
        }
      };
      // Add local tracks
      if (localStream) {
        localStream.getTracks().forEach((track) => {
          peerConnection.addTrack(track, localStream);
        });
      }
      // Set remote description and create answer in one go
      await peerConnection.setRemoteDescription(offer);
      const answer = await peerConnection.createAnswer();
      await peerConnection.setLocalDescription(answer);
      // Send answer
      emit(SOCKET_EVENTS.EMITTER.HUDDLE_ANSWER, {
        huddleId,
        sender: receiver,
        receiver: sender,
        answer: peerConnection.localDescription.toJSON(), // Send as JSON
      });
      // Apply pending candidates
      if (pendingCandidates.current.has(sender)) {
        const candidates = pendingCandidates.current.get(sender);
        for (const candidate of candidates) {
          try {
            await peerConnection.addIceCandidate(candidate);
          } catch (err) {
            console.error("Error adding pending ICE candidate:", err);
          }
        }
        pendingCandidates.current.delete(sender);
      }
    } catch (error) {
      console.error(`Error handling offer from ${sender}:`, error);
    }
  },
  [workspaceProfileInfo?.userId, huddleId, localStream]
);

  const handleReceivedAnswer = useCallback(
  async ({ sender, receiver, answer }) => {
    console.log("ANSWER RECEIVED from:", sender, "for:", receiver);
    if (receiver !== workspaceProfileInfo?.userId) return;
    const peerConnection = peerConnections.current.get(sender);
    if (!peerConnection) {
      console.error(`No peer connection found for ${sender}`);
      return;
    }
    // Log current state
    console.log(`PC state - signaling: ${peerConnection.signalingState}, connection: ${peerConnection.connectionState}`);
    // ONLY set remote description if we're in the right state
    if (peerConnection.signalingState === "have-local-offer") {
      try {
        await peerConnection.setRemoteDescription(answer);
        console.log(`Answer set successfully for ${sender}`);
      } catch (error) {
        console.error(`Error setting answer from ${sender}:`, error);
      }
    } else {
      console.log(`Dropping answer from ${sender} - unexpected state: ${peerConnection.signalingState}`);
      // Don't throw error, just ignore the answer
    }
  },
  [workspaceProfileInfo?.userId]
);

  const setupPeerConnectionHandlers = (peerConnection, userId) => {
    peerConnection.ontrack = (event) => {
      console.log("Received remote track from:", userId);
      const remoteStream = new MediaStream();
      event.streams[0].getTracks().forEach((track) => {
        remoteStream.addTrack(track);
      });
      if (remoteStreamsRef.current) {
        remoteStreamsRef.current[userId] = remoteStream;
        forceUpdate((n) => n + 1);
      }
    };
    peerConnection.onicecandidate = ({ candidate }) => {
      if (candidate) {
        emit(SOCKET_EVENTS.EMITTER.HUDDLE_ICE_CANDIDATE, {
          huddleId,
          sender: workspaceProfileInfo?.userId,
          receiver: userId,
          candidate,
        });
      }
    };
    peerConnection.onconnectionstatechange = () => {
      console.log(
        `Connection state for ${userId}: ${peerConnection.connectionState}`
      );
    };
    peerConnection.onsignalingstatechange = () => {
      console.log(
        `Signaling state for ${userId}: ${peerConnection.signalingState}`
      );
    };
    // Handle negotiation needed
    peerConnection.onnegotiationneeded = async () => {
      console.log(`Negotiation needed for ${userId}`);
      try {
        makingOffer.current.set(userId, true);
        await peerConnection.setLocalDescription(
          await peerConnection.createOffer()
        );
        emit(SOCKET_EVENTS.EMITTER.HUDDLE_OFFER, {
          huddleId,
          sender: workspaceProfileInfo?.userId,
          receiver: userId,
          offer: peerConnection.localDescription,
        });
      } catch (error) {
        console.error(`Error during negotiation with ${userId}:`, error);
      } finally {
        makingOffer.current.set(userId, false);
      }
    };
  };

 const handleReceiveIceCandidate = useCallback(
  async ({ sender, receiver, candidate }) => {
    if (receiver !== workspaceProfileInfo?.userId) return;
    const peerConnection = peerConnections.current.get(sender);
    if (peerConnection && peerConnection.remoteDescription) {
      try {
        await peerConnection.addIceCandidate(candidate);
      } catch (err) {
        console.error("Error adding ICE candidate:", err);
      }
    } else {
      // Buffer the candidate
      if (!pendingCandidates.current.has(sender)) {
        pendingCandidates.current.set(sender, []);
      }
      pendingCandidates.current.get(sender).push(candidate);
    }
  },
  [workspaceProfileInfo?.userId]
);
  useEffect(() => {
    return () => {
      makingOffer.current.clear();
      ignoreOffer.current.clear();
      isSettingRemoteAnswerPending.current.clear();
    };
  }, []);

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
