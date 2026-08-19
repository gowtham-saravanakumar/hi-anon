import { useCallback, useEffect, useRef, useState } from "react";
import { getSocket } from "@/lib/socket";
import { getIceServers } from "@/lib/webrtc";

export const REPORT_REASONS = [
  "Nudity or sexual content",
  "Harassment or hate speech",
  "Underage user",
  "Spam or scam",
  "Something else",
];

export function formatElapsed(ms) {
  const total = Math.floor(ms / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, "0");
  const s = String(total % 60).padStart(2, "0");
  return `${m}:${s}`;
}

/**
 * All matchmaking/WebRTC/chat logic for one page, locked to a single
 * mode ("video" or "text") for that page's lifetime — the video page
 * and the text page each call this with a fixed mode, so there's no
 * in-page mode switch and no shared state between the two features.
 */
export default function useStrangerChat(mode) {
  const [status, setStatus] = useState("idle"); // idle | searching | connected | ended
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [connectedAt, setConnectedAt] = useState(null);
  const [elapsed, setElapsed] = useState(0);
  const [mediaError, setMediaError] = useState(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const socketRef = useRef(null);
  const localStreamRef = useRef(null);
  const pcRef = useRef(null);
  const remoteStreamRef = useRef(null);
  const pendingCandidatesRef = useRef([]);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const chatEndRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const toastTimeoutRef = useRef(null);

  const showToast = useCallback((text) => {
    setToast(text);
    window.clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // ---------- WebRTC plumbing ----------

  const teardownPeerConnection = useCallback(() => {
    if (pcRef.current) {
      pcRef.current.ontrack = null;
      pcRef.current.onicecandidate = null;
      pcRef.current.onconnectionstatechange = null;
      pcRef.current.close();
      pcRef.current = null;
    }
    pendingCandidatesRef.current = [];
    remoteStreamRef.current = null;
    if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
  }, []);

  const stopLocalMedia = useCallback(() => {
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((t) => t.stop());
      localStreamRef.current = null;
    }
    if (localVideoRef.current) localVideoRef.current.srcObject = null;
  }, []);

  const ensureLocalMedia = useCallback(async () => {
    if (mode !== "video") return null;
    if (localStreamRef.current) return localStreamRef.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 960 }, height: { ideal: 540 } },
        audio: true,
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;
      setMediaError(null);
      setMicOn(true);
      setCamOn(true);
      return stream;
    } catch (err) {
      setMediaError(
        err?.name === "NotAllowedError"
          ? "Camera/mic access was blocked. Allow access and try again."
          : "Couldn't access your camera/mic. Check another app isn't using it."
      );
      throw err;
    }
  }, [mode]);

  /**
   * Handles a connection that's gone bad (ICE failed, or the
   * underlying transport dropped) the same way a partner leaving
   * does, so nobody is ever stuck staring at a frozen/blank video
   * with no way forward.
   */
  const handleConnectionLost = useCallback(
    (message) => {
      teardownPeerConnection();
      setStatus("ended");
      setConnectedAt(null);
      setPartnerTyping(false);
      if (message) showToast(message);
    },
    [teardownPeerConnection, showToast]
  );

  const createPeerConnection = useCallback(
    (emit) => {
      const pc = new RTCPeerConnection({ iceServers: getIceServers() });

      // Build the remote stream up front and attach it to the <video>
      // element immediately, then add tracks to it as they arrive.
      // This is more robust than relying on event.streams[0] from the
      // ontrack event, which isn't populated identically across every
      // browser/network path and is the most common cause of "one
      // side never sees the other" bugs in hand-rolled WebRTC apps.
      const remoteStream = new MediaStream();
      remoteStreamRef.current = remoteStream;
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = remoteStream;
      }

      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => {
          pc.addTrack(track, localStreamRef.current);
        });
      }

      pc.ontrack = (event) => {
        if (!remoteStream.getTracks().includes(event.track)) {
          remoteStream.addTrack(event.track);
        }
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          emit("webrtc:ice-candidate", { candidate: event.candidate });
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === "failed") {
          handleConnectionLost("Connection dropped. Try again.");
        }
      };

      pcRef.current = pc;
      return pc;
    },
    [handleConnectionLost]
  );

  // ---------- Socket + matchmaking ----------

  useEffect(() => {
    const socket = getSocket();
    socketRef.current = socket;
    socket.connect();

    const emit = (event, payload) => socket.emit(event, payload);

    async function flushPendingCandidates(pc) {
      const queued = pendingCandidatesRef.current;
      pendingCandidatesRef.current = [];
      for (const c of queued) {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(c));
        } catch {
          /* ignore stray candidates */
        }
      }
    }

    socket.on("searching", () => setStatus("searching"));

    socket.on("matched", async ({ initiator }) => {
      setStatus("connected");
      setConnectedAt(Date.now());
      setMessages([]);
      const pc = createPeerConnection(emit);

      if (initiator) {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        emit("webrtc:offer", { sdp: pc.localDescription });
      }
    });

    socket.on("webrtc:offer", async ({ sdp }) => {
      const pc = pcRef.current;
      if (!pc) return;
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      await flushPendingCandidates(pc);
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      emit("webrtc:answer", { sdp: pc.localDescription });
    });

    socket.on("webrtc:answer", async ({ sdp }) => {
      const pc = pcRef.current;
      if (!pc) return;
      await pc.setRemoteDescription(new RTCSessionDescription(sdp));
      await flushPendingCandidates(pc);
    });

    socket.on("webrtc:ice-candidate", async ({ candidate }) => {
      const pc = pcRef.current;
      if (!pc) return;
      if (!pc.remoteDescription || !pc.remoteDescription.type) {
        pendingCandidatesRef.current.push(candidate);
        return;
      }
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        /* ignore stray/late candidates from a torn-down connection */
      }
    });

    socket.on("chat:message", (msg) => {
      setMessages((prev) => [...prev, msg]);
      setPartnerTyping(false);
    });

    socket.on("chat:typing", ({ isTyping }) => setPartnerTyping(isTyping));

    socket.on("partner-left", () => {
      teardownPeerConnection();
      setStatus("ended");
      setConnectedAt(null);
      setPartnerTyping(false);
      showToast("Stranger disconnected");
    });

    return () => {
      socket.off("searching");
      socket.off("matched");
      socket.off("webrtc:offer");
      socket.off("webrtc:answer");
      socket.off("webrtc:ice-candidate");
      socket.off("chat:message");
      socket.off("chat:typing");
      socket.off("partner-left");
      teardownPeerConnection();
      stopLocalMedia();
      socket.emit("stop");
      socket.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Live elapsed-time readout while connected.
  useEffect(() => {
    if (status !== "connected" || !connectedAt) return;
    const id = setInterval(() => setElapsed(Date.now() - connectedAt), 1000);
    return () => clearInterval(id);
  }, [status, connectedAt]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, partnerTyping]);

  // ---------- User actions ----------

  const start = useCallback(async () => {
    setMediaError(null);
    try {
      if (mode === "video") await ensureLocalMedia();
      socketRef.current?.emit("find-partner", { mode });
      setStatus("searching");
    } catch {
      // ensureLocalMedia already set mediaError; stay on idle screen.
    }
  }, [mode, ensureLocalMedia]);

  const next = useCallback(() => {
    teardownPeerConnection();
    setMessages([]);
    setConnectedAt(null);
    setPartnerTyping(false);
    setStatus("searching");
    socketRef.current?.emit("next");
  }, [teardownPeerConnection]);

  const stop = useCallback(() => {
    teardownPeerConnection();
    stopLocalMedia();
    setMessages([]);
    setConnectedAt(null);
    setPartnerTyping(false);
    setStatus("idle");
    setMicOn(true);
    setCamOn(true);
    socketRef.current?.emit("stop");
  }, [teardownPeerConnection, stopLocalMedia]);

  const submitReport = useCallback(
    (reason) => {
      socketRef.current?.emit("report", { reason });
      teardownPeerConnection();
      setMessages([]);
      setConnectedAt(null);
      setReportOpen(false);
      setStatus("searching");
      showToast("Reported. Finding you someone new");
    },
    [teardownPeerConnection, showToast]
  );

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextVal = !micOn;
    stream.getAudioTracks().forEach((t) => (t.enabled = nextVal));
    setMicOn(nextVal);
  }, [micOn]);

  const toggleCam = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextVal = !camOn;
    stream.getVideoTracks().forEach((t) => (t.enabled = nextVal));
    setCamOn(nextVal);
  }, [camOn]);

  const sendMessage = useCallback(() => {
    const text = draft.trim();
    if (!text || status !== "connected") return;
    socketRef.current?.emit("chat:message", { text });
    setMessages((prev) => [...prev, { id: `me-${Date.now()}`, text, from: "me", timestamp: Date.now() }]);
    setDraft("");
    socketRef.current?.emit("chat:typing", { isTyping: false });
  }, [draft, status]);

  const onDraftChange = useCallback((value) => {
    setDraft(value);
    socketRef.current?.emit("chat:typing", { isTyping: value.length > 0 });
    window.clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = window.setTimeout(() => {
      socketRef.current?.emit("chat:typing", { isTyping: false });
    }, 1500);
  }, []);

  return {
    status,
    elapsed,
    mediaError,
    micOn,
    camOn,
    toast,
    messages,
    draft,
    partnerTyping,
    reportOpen,
    localVideoRef,
    remoteVideoRef,
    chatEndRef,
    start,
    next,
    stop,
    toggleMic,
    toggleCam,
    onDraftChange,
    sendMessage,
    openReport: () => setReportOpen(true),
    closeReport: () => setReportOpen(false),
    submitReport,
  };
}
