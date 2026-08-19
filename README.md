# Hi Anon

*Someone new is on the line.*

A browser-based random video/text chat app, in the spirit of Omegle:
no sign-up, no accounts, get matched with a random stranger, "Next"
to get someone new. Works on desktop and mobile Chrome/Safari/
Firefox — nothing to install.

Video Chat and Text Chat are **separate pages/features**, not a
mode toggle on one screen:

- `/` — landing page, age gate, then a choice between the two
- `/video` — full-screen video call, no text panel at all
- `/chat` — text-only messaging, no camera/mic ever requested

Built as one Next.js app with a Socket.IO signaling server attached
to the same process. Video and audio travel peer-to-peer over
WebRTC; the server only relays matchmaking events, SDP offers/
answers, ICE candidates, and text chat — it never touches media and
doesn't store chat history.

The UI follows a Google Material-inspired design language: light
surfaces, generous whitespace, rounded elements, subtle motion, and
mobile-first responsive layout across phones, tablets, laptops, and
large monitors. The video call itself is a true full-bleed screen
(remote video fills the entire viewport, floating overlay controls)
rather than a boxed video inside the app chrome.

## Run it

```bash
npm install
npm run dev       # http://localhost:3000
```

Production:

```bash
npm run build
npm run start
```

On Render: **Web Service** (not Static Site), Root Directory set to
wherever this folder lives in your repo, Build Command
`npm install && npm run build`, Start Command `npm run start`. Leave
`PORT` alone — Render injects it and `server.js` already reads
`process.env.PORT`.

## Why video was one-directional before, and what changed

Two separate bugs were fixed:

1. **No TURN server.** Text chat and the "Connected" status go
   through the Socket.IO server, so they always worked. Video/audio
   need a *direct* peer-to-peer connection, and most mobile networks
   (carrier CGNAT, some Wi-Fi/firewalls) block that without a TURN
   relay. `lib/webrtc.js` now defaults to a free public TURN server
   (Open Relay Project) so a direct connection isn't required — see
   the comments in that file for how to swap in your own free TURN
   credentials for more headroom than the shared public ones offer.

2. **Fragile remote-stream handling.** The old code set
   `remoteVideo.srcObject = event.streams[0]` on every `ontrack`
   event. `event.streams[0]` isn't populated identically by every
   browser/network path, which is a well-known source of exactly the
   "one side sees the other, the other doesn't" symptom. `lib/
   useStrangerChat.js` now builds a `MediaStream` up front, attaches
   it to the `<video>` element immediately, and adds each track to it
   as it arrives — the standard, more compatible pattern. It also
   watches `RTCPeerConnection.connectionState` and treats a `failed`
   connection like the stranger leaving, so nobody is stuck staring
   at a frozen black screen with no way forward.

If video still doesn't connect for a specific pair after this, the
next thing to check is whether both people actually granted camera
permission (a silent `NotAllowedError` on one side means that side
never sends any video track at all) — the idle screen now shows a
clear error message when that happens instead of failing silently.

## How matching works

- Two in-memory queues (`video`, `text`) hold waiting sockets —
  completely separate, so a video-mode wait never matches a
  text-mode wait.
- `find-partner` either matches you with the first compatible
  person waiting, or puts you in the queue and you get `searching`.
- Once matched, one side is designated `initiator` and creates the
  WebRTC offer; the other answers. ICE candidates arriving before
  the remote description is set are queued and flushed after
  `setRemoteDescription`.
- `next` tears down your current pair and re-queues *you*
  automatically. Your ex-partner is notified ("Stranger
  disconnected") but is **not** auto-requeued — they choose when to
  search again, same as real Omegle.
- `stop` releases your camera/mic and leaves you idle.
- `report` logs a lightweight, timestamped reason server-side, ends
  the chat, disconnects the reported side without requeuing them,
  and requeues you.

## Safety, moderation & legal — read before a real launch

This app ships with baseline safety UX (an 18+/rules gate before any
camera access, a visible Report control, no persistence, no
accounts), but **that is not a moderation system.** If you intend to
put this in front of real strangers on the open internet rather than
just testing it yourself, a few things are worth doing first:

- **Content moderation.** There's currently nothing detecting
  nudity, violence, or abuse in video, and nothing filtering text.
  Omegle itself was shut down in 2023 after lawsuits alleging it
  connected minors with adults who sexually abused them — that's the
  specific failure mode this category of product needs to design
  against, not a hypothetical. Realistic options: periodic
  server-side frame sampling through an image-moderation API,
  text filtering for chat, and a real human review queue for
  reports (the current `reportLog` in `server.js` is a placeholder,
  not a queue).
- **Legal reporting obligations.** In the US, providers that become
  aware of child sexual abuse material are legally required to report
  it to NCMEC's CyberTipline (18 U.S.C. § 2258A); other countries
  have their own equivalents. If you're operating this for real
  users, talk to a lawyer about what applies to you before launch,
  not after.
- **Age verification.** The current gate is an honesty checkbox — the
  same as Omegle's was. It stops no one. If minors reaching this
  product is a real risk for your audience, look at actual age-
  verification approaches, not just a checkbox.
- **Abuse/ban durability.** State lives only in server memory and
  resets on every restart or across multiple server instances, so
  there's no real ban list. A repeat-offender system needs some
  durable store keyed off something more persistent than a socket ID
  (hashed IP, device fingerprint, etc.), with the usual privacy
  trade-offs that come with collecting any of that.
- **TURN server.** The default is a free, shared, rate-limited public
  relay — fine for testing/casual use, not a guarantee at real
  traffic. Get your own free TURN credentials (20GB/month) at
  https://dashboard.metered.ca/signup and set `NEXT_PUBLIC_TURN_URLS`,
  `NEXT_PUBLIC_TURN_USERNAME`, `NEXT_PUBLIC_TURN_CREDENTIAL` as
  environment variables — no code changes needed.
- **Rate limiting / bot resistance.** `server.js` has minimal
  cooldowns on matching and chat to blunt basic spam; it isn't
  hardened against a determined bot farm hammering the matchmaker.

None of the above blocks you from running and testing this now — it's
scoped for that. It's what stands between "works on my machine" and
"safe to hand strangers a link to."

## Project layout

```
server.js                    Next.js + Socket.IO matchmaking/signaling server
lib/socket.js                 Socket.IO client singleton
lib/webrtc.js                 ICE server config (STUN + default TURN, env-var override)
lib/useStrangerChat.js        All matchmaking/WebRTC/chat state, locked to one mode per call
lib/useAgeConsent.js          Shared 18+ consent check (localStorage-backed)
components/BrandMark.js       Logo/icon components (WebP)
components/AgeGate.js         18+/rules gate, shown before any camera access
components/DeveloperCredits.js Footer/About credit block + social links
components/VideoCallScreen.js Full-screen video call UI (used only by /video)
components/TextChatScreen.js  Text-only chat UI (used only by /chat)
pages/index.js                Landing: age gate -> choose Video or Text
pages/video.js                Video Chat route
pages/chat.js                 Text Chat route
public/                       Compressed WebP/PNG/ICO brand assets (~160KB total)
```
