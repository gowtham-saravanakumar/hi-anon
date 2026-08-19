/**
 * Single-process server for "Hi Anon".
 *
 * Runs the Next.js frontend AND the Socket.IO realtime backend
 * (random matchmaking + WebRTC signaling relay + ephemeral text chat)
 * on one Node process / one port.
 *
 *   npm install
 *   npm run build
 *   npm start
 *
 * ---------------------------------------------------------------
 * WHAT THIS SERVER DOES NOT DO (by design, and things to add
 * before running this for real strangers on the open internet):
 *
 *  - It never sees or records audio/video. Media flows peer-to-peer
 *    over WebRTC; this process only relays SDP/ICE signaling and
 *    text chat messages, and does not store either.
 *
 *  - It has NO content moderation (no nudity/violence detection on
 *    video, no profanity/PII filtering on text). Every operator of a
 *    public stranger-video-chat service needs a moderation strategy
 *    before launch — see README.md "Safety, moderation & legal".
 *
 *  - It has NO TURN server configured, only public STUN. Two peers
 *    behind restrictive/symmetric NATs (common on mobile carriers
 *    and corporate networks) will fail to connect without a TURN
 *    relay. See README.md for how to add one (e.g. coturn, Twilio,
 *    Cloudflare Calls).
 *
 *  - It keeps only in-memory, process-lifetime state (queue, pairs,
 *    a short in-memory report log). Restarting the process forgets
 *    everything. There is no database and no user accounts, which is
 *    intentional for an anonymous, no-signup product — but it also
 *    means there's no durable ban list. See README.md.
 * ---------------------------------------------------------------
 */
const { createServer } = require("http");
const next = require("next");
const { Server } = require("socket.io");
const { nanoid } = require("nanoid");

const dev = process.env.NODE_ENV !== "production";
const PORT = process.env.PORT || 3000;

// Minimum time between "find/next" actions per socket, and between
// chat messages, so one client can't hammer the matchmaker or flood
// a partner. This is a basic abuse-resistance measure, not a
// substitute for real rate limiting/WAF at the infra layer.
const MATCH_ACTION_COOLDOWN_MS = 700;
const CHAT_MIN_INTERVAL_MS = 250;
const MAX_MESSAGE_LEN = 1000;
const MAX_REPORT_LOG = 500;

const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const server = createServer((req, res) => handle(req, res));
  const io = new Server(server, {
    path: "/socket.io",
  });

  // mode -> array of waiting socket ids, in arrival order
  const waiting = { video: [], text: [] };

  // Very small in-memory report log, useful for spotting patterns
  // during development. Replace with a real moderation queue /
  // database before taking this to production.
  const reportLog = [];

  function removeFromWaiting(socketId) {
    for (const mode of Object.keys(waiting)) {
      const i = waiting[mode].indexOf(socketId);
      if (i !== -1) waiting[mode].splice(i, 1);
    }
  }

  function actionAllowed(socket) {
    const now = Date.now();
    const last = socket.data.lastAction || 0;
    if (now - last < MATCH_ACTION_COOLDOWN_MS) return false;
    socket.data.lastAction = now;
    return true;
  }

  /**
   * Try to pair `socket` with someone already waiting in the same
   * mode. If nobody is waiting, it joins the queue instead.
   */
  function findPartner(socket, mode) {
    socket.data.mode = mode;
    const queue = waiting[mode];

    // Look for the first waiting socket that isn't this one and is
    // still actually connected.
    let partnerId = null;
    while (queue.length) {
      const candidateId = queue.shift();
      if (candidateId === socket.id) continue;
      const candidateSocket = io.sockets.sockets.get(candidateId);
      if (candidateSocket && candidateSocket.connected) {
        partnerId = candidateId;
        break;
      }
    }

    if (!partnerId) {
      queue.push(socket.id);
      socket.emit("searching");
      return;
    }

    const partnerSocket = io.sockets.sockets.get(partnerId);
    const pairId = nanoid(12);

    socket.join(pairId);
    partnerSocket.join(pairId);

    socket.data.partnerId = partnerId;
    socket.data.pairId = pairId;
    partnerSocket.data.partnerId = socket.id;
    partnerSocket.data.pairId = pairId;

    // The socket that was already waiting creates the WebRTC offer;
    // the one that just arrived answers. Order doesn't matter, it
    // just needs exactly one initiator per pair.
    partnerSocket.emit("matched", { pairId, initiator: true, mode });
    socket.emit("matched", { pairId, initiator: false, mode });
  }

  function leavePair(socket, { requeue }) {
    removeFromWaiting(socket.id);

    const partnerId = socket.data.partnerId;
    const pairId = socket.data.pairId;

    if (pairId) socket.leave(pairId);
    socket.data.partnerId = null;
    socket.data.pairId = null;

    if (partnerId) {
      const partnerSocket = io.sockets.sockets.get(partnerId);
      if (partnerSocket) {
        partnerSocket.data.partnerId = null;
        partnerSocket.data.pairId = null;
        partnerSocket.emit("partner-left");
      }
    }

    if (requeue && socket.data.mode) {
      findPartner(socket, socket.data.mode);
    }
  }

  io.on("connection", (socket) => {
    socket.data.mode = null;
    socket.data.partnerId = null;
    socket.data.pairId = null;
    socket.data.lastAction = 0;
    socket.data.lastChatAt = 0;

    socket.on("find-partner", ({ mode }) => {
      if (mode !== "video" && mode !== "text") return;
      if (socket.data.partnerId) return; // already paired
      if (!actionAllowed(socket)) return;
      findPartner(socket, mode);
    });

    socket.on("webrtc:offer", ({ sdp }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId || !sdp) return;
      io.to(partnerId).emit("webrtc:offer", { sdp });
    });

    socket.on("webrtc:answer", ({ sdp }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId || !sdp) return;
      io.to(partnerId).emit("webrtc:answer", { sdp });
    });

    socket.on("webrtc:ice-candidate", ({ candidate }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId || !candidate) return;
      io.to(partnerId).emit("webrtc:ice-candidate", { candidate });
    });

    socket.on("chat:message", ({ text }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId || typeof text !== "string") return;
      const trimmed = text.trim();
      if (!trimmed) return;

      const now = Date.now();
      if (now - socket.data.lastChatAt < CHAT_MIN_INTERVAL_MS) return;
      socket.data.lastChatAt = now;

      const msg = {
        id: nanoid(8),
        text: trimmed.slice(0, MAX_MESSAGE_LEN),
        from: "stranger",
        timestamp: now,
      };
      // Relayed only — never stored server-side.
      io.to(partnerId).emit("chat:message", msg);
    });

    socket.on("chat:typing", ({ isTyping }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId) return;
      io.to(partnerId).emit("chat:typing", { isTyping: !!isTyping });
    });

    socket.on("next", () => {
      if (!actionAllowed(socket)) return;
      leavePair(socket, { requeue: true });
    });

    socket.on("stop", () => {
      leavePair(socket, { requeue: false });
      socket.data.mode = null;
    });

    // Ends the current chat, logs a lightweight report, and lets the
    // reporter search again. The reported partner is disconnected
    // from the pair (not auto-requeued) as a small deterrent. This
    // is NOT a moderation system — see README.md.
    socket.on("report", ({ reason }) => {
      const partnerId = socket.data.partnerId;
      if (!partnerId) return;

      reportLog.push({
        at: new Date().toISOString(),
        reason: typeof reason === "string" ? reason.slice(0, 200) : "unspecified",
      });
      if (reportLog.length > MAX_REPORT_LOG) reportLog.shift();
      console.warn(`[report] ${reportLog[reportLog.length - 1].at} — ${reportLog[reportLog.length - 1].reason}`);

      leavePair(socket, { requeue: true });
    });

    socket.on("disconnect", () => {
      leavePair(socket, { requeue: false });
    });
  });

  server.listen(PORT, () => {
    console.log(`> Hi Anon is running on port ${PORT} (${dev ? "development" : "production"})`);
  });
});
