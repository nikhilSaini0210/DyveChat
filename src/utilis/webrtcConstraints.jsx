export const peerConstraints = {
  iceServers: [
    {
      url: "stun:global.stun.twilio.com:3478",
      urls: "stun:global.stun.twilio.com:3478",
    },
    {
      url: "turn:global.turn.twilio.com:3478?transport=udp",
      username:
        "299da65d3a2e138312b289e798bfb7faa3b4d12b4cada0b5fc0c26e0838212f5",
      urls: "turn:global.turn.twilio.com:3478?transport=udp",
      credential: "g9Tc21pMWQDeixuVDDzhC6a+JXtjZZUnrqcrCc1D/Xc=",
    },
    {
      url: "turn:global.turn.twilio.com:3478?transport=tcp",
      username:
        "299da65d3a2e138312b289e798bfb7faa3b4d12b4cada0b5fc0c26e0838212f5",
      urls: "turn:global.turn.twilio.com:3478?transport=tcp",
      credential: "g9Tc21pMWQDeixuVDDzhC6a+JXtjZZUnrqcrCc1D/Xc=",
    },
    {
      url: "turn:global.turn.twilio.com:443?transport=tcp",
      username:
        "299da65d3a2e138312b289e798bfb7faa3b4d12b4cada0b5fc0c26e0838212f5",
      urls: "turn:global.turn.twilio.com:443?transport=tcp",
      credential: "g9Tc21pMWQDeixuVDDzhC6a+JXtjZZUnrqcrCc1D/Xc=",
    },
  ],
};
