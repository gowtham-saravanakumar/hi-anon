import Link from "next/link";
import useStrangerChat, { formatElapsed, REPORT_REASONS } from "@/lib/useStrangerChat";
import { BrandIcon } from "@/components/BrandMark";

function GoogleSpinner({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" className="animate-spin4" aria-hidden="true">
      <circle cx="22" cy="22" r="18" fill="none" stroke="#3C4043" strokeWidth="5" />
      <path d="M22 4 A18 18 0 0 1 40 22" fill="none" stroke="#4285F4" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 22 A18 18 0 0 1 30.5 37.5" fill="none" stroke="#EA4335" strokeWidth="5" strokeLinecap="round" />
      <path d="M30.5 37.5 A18 18 0 0 1 12 35" fill="none" stroke="#FBBC05" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 35 A18 18 0 0 1 22 4" fill="none" stroke="#34A853" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function BackLink({ dark }) {
  return (
    <Link
      href="/"
      className={`h-9 w-9 rounded-full flex items-center justify-center transition ${
        dark ? "text-white/90 hover:bg-white/10" : "text-faint hover:text-ink hover:bg-surfacealt"
      }`}
      aria-label="Back to Hi Anon home"
      title="Back"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </Link>
  );
}

function IdleScreen({ mediaError, onStart }) {
  return (
    <div className="h-[100dvh] w-full flex flex-col bg-surface">
      <header className="safe-top flex items-center px-3 py-3">
        <BackLink />
      </header>
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
        <BrandIcon className="h-14 w-14 animate-bob" />
        <div className="max-w-sm">
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">Video Chat</h1>
          <p className="text-subtle mt-2 text-sm sm:text-base">
            Get matched instantly with a random stranger, full screen, face
            to face. Hit Next any time for someone new.
          </p>
        </div>
        {mediaError && <p className="text-red text-sm max-w-xs bg-redsoft rounded-xl px-3 py-2">{mediaError}</p>}
        <button
          onClick={onStart}
          className="w-full max-w-xs rounded-full bg-blue text-white font-display font-bold text-[15px] py-4
                     shadow-card hover:bg-bluedeep active:scale-[0.99] transition"
        >
          Start video chat
        </button>
        <p className="text-[11px] text-faint">18+ only · Report ends the chat instantly</p>
      </div>
    </div>
  );
}

function SearchingScreen({ onStop }) {
  return (
    <div className="h-[100dvh] w-full flex flex-col bg-ink text-white">
      <header className="safe-top flex items-center px-3 py-3">
        <BackLink dark />
      </header>
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
        <GoogleSpinner size={56} />
        <div>
          <h2 className="font-display text-xl font-bold">Looking for someone to video chat…</h2>
          <p className="text-white/60 mt-1 text-sm">This is usually quick.</p>
        </div>
        <button
          onClick={onStop}
          className="rounded-full border border-white/25 text-white px-6 py-2.5 text-sm font-medium hover:bg-white/10 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function EndedScreen({ onNext, onStop }) {
  return (
    <div className="h-[100dvh] w-full flex flex-col bg-ink text-white">
      <header className="safe-top flex items-center px-3 py-3">
        <BackLink dark />
      </header>
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-5">
        <BrandIcon className="h-16 w-16" />
        <h2 className="font-display text-xl font-bold">Stranger disconnected</h2>
        <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none">
          <button
            onClick={onNext}
            className="rounded-full bg-blue text-white font-display font-bold px-6 py-3 shadow-card hover:bg-bluedeep active:scale-[0.99] transition"
          >
            Find someone new
          </button>
          <button
            onClick={onStop}
            className="rounded-full border border-white/25 text-white px-6 py-3 font-medium hover:bg-white/10 transition"
          >
            Stop
          </button>
        </div>
      </div>
    </div>
  );
}

function IconButton({ active, danger, onClick, children, label }) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`h-12 w-12 rounded-full flex items-center justify-center transition active:scale-95 ${
        danger
          ? "bg-red/90 text-white hover:bg-red"
          : active
          ? "bg-white/15 text-white hover:bg-white/25"
          : "bg-red text-white"
      }`}
    >
      {children}
    </button>
  );
}

function ReportModal({ open, onClose, onSubmit }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/60 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-surface shadow-elevated p-6 animate-floatup">
        <h3 className="font-display text-lg font-bold text-ink">Report this stranger</h3>
        <p className="text-subtle text-sm mt-1">This ends the chat immediately. Pick a reason:</p>
        <div className="mt-4 space-y-1.5">
          {REPORT_REASONS.map((r) => (
            <button
              key={r}
              onClick={() => onSubmit(r)}
              className="w-full text-left rounded-xl px-3.5 py-3 text-sm text-ink hover:bg-redsoft hover:text-red transition"
            >
              {r}
            </button>
          ))}
        </div>
        <button
          onClick={onClose}
          className="mt-3 w-full text-center text-sm font-medium text-subtle hover:text-ink py-2 transition"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

function Toast({ text }) {
  if (!text) return null;
  return (
    <div className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-ink text-white text-sm px-4 py-2.5 rounded-full shadow-pop animate-floatup z-40">
      {text}
    </div>
  );
}

export default function VideoCallScreen() {
  const chat = useStrangerChat("video");
  const { status } = chat;

  if (status === "idle") return <IdleScreen mediaError={chat.mediaError} onStart={chat.start} />;
  if (status === "searching") return <SearchingScreen onStop={chat.stop} />;
  if (status === "ended") return <EndedScreen onNext={chat.next} onStop={chat.stop} />;

  // status === "connected" — true full-bleed video call.
  return (
    <div className="h-[100dvh] w-full relative bg-ink overflow-hidden">
      <video
        ref={chat.remoteVideoRef}
        autoPlay
        playsInline
        className="absolute inset-0 h-full w-full object-cover"
      />

      {/* Top overlay: back button + connection status, floats over the video */}
      <div className="safe-top absolute inset-x-0 top-0 flex items-center justify-between px-3 py-3 bg-gradient-to-b from-black/55 to-transparent">
        <BackLink dark />
        <span className="flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 text-xs font-medium text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-green animate-pulse2" />
          {formatElapsed(chat.elapsed)}
        </span>
      </div>

      {/* Self PiP */}
      <div className="absolute right-3 bottom-28 sm:right-5 sm:bottom-24 h-28 w-20 sm:h-36 sm:w-28 rounded-xl border-2 border-white/80 overflow-hidden bg-ink shadow-pop">
        <video
          ref={chat.localVideoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover ${chat.camOn ? "" : "opacity-0"}`}
        />
        {!chat.camOn && (
          <div className="absolute inset-0 flex items-center justify-center text-white/70 text-[10px] text-center px-1">
            Camera off
          </div>
        )}
      </div>

      {/* Bottom overlay: controls, floats over the video */}
      <div className="safe-bottom absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 sm:gap-4 px-4 py-5 bg-gradient-to-t from-black/60 to-transparent flex-wrap">
        <IconButton active={chat.micOn} onClick={chat.toggleMic} label={chat.micOn ? "Mute mic" : "Unmute mic"}>
          {chat.micOn ? "🎤" : "🔇"}
        </IconButton>
        <IconButton active={chat.camOn} onClick={chat.toggleCam} label={chat.camOn ? "Turn camera off" : "Turn camera on"}>
          {chat.camOn ? "📷" : "🚫"}
        </IconButton>

        <button
          onClick={chat.stop}
          className="rounded-full border border-white/30 text-white px-5 py-3 text-sm font-medium hover:bg-white/10 transition"
        >
          Stop
        </button>
        <button
          onClick={chat.next}
          className="rounded-full bg-blue text-white font-display font-bold px-7 py-3 text-sm shadow-pop hover:bg-bluedeep active:scale-[0.99] transition"
        >
          Next
        </button>

        <IconButton danger onClick={chat.openReport} label="Report">
          ⚑
        </IconButton>
      </div>

      <Toast text={chat.toast} />
      <ReportModal open={chat.reportOpen} onClose={chat.closeReport} onSubmit={chat.submitReport} />
    </div>
  );
}
