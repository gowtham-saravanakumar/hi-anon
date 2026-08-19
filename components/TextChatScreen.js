import Link from "next/link";
import useStrangerChat, { REPORT_REASONS } from "@/lib/useStrangerChat";
import { BrandIcon } from "@/components/BrandMark";

function GoogleSpinner({ size = 44 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 44 44" className="animate-spin4" aria-hidden="true">
      <circle cx="22" cy="22" r="18" fill="none" stroke="#E8EAED" strokeWidth="5" />
      <path d="M22 4 A18 18 0 0 1 40 22" fill="none" stroke="#4285F4" strokeWidth="5" strokeLinecap="round" />
      <path d="M40 22 A18 18 0 0 1 30.5 37.5" fill="none" stroke="#EA4335" strokeWidth="5" strokeLinecap="round" />
      <path d="M30.5 37.5 A18 18 0 0 1 12 35" fill="none" stroke="#FBBC05" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 35 A18 18 0 0 1 22 4" fill="none" stroke="#34A853" strokeWidth="5" strokeLinecap="round" />
    </svg>
  );
}

function BackLink() {
  return (
    <Link
      href="/"
      className="h-9 w-9 rounded-full flex items-center justify-center text-faint hover:text-ink hover:bg-surfacealt transition"
      aria-label="Back to Hi Anon home"
      title="Back"
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </Link>
  );
}

function StatusChip({ status }) {
  const map = {
    idle: { dot: "bg-faint", text: "text-subtle", label: "Offline" },
    searching: { dot: "bg-blue animate-pulse2", text: "text-blue", label: "Searching…" },
    connected: { dot: "bg-green animate-pulse2", text: "text-green", label: "Connected" },
    ended: { dot: "bg-red", text: "text-red", label: "Disconnected" },
  };
  const s = map[status] || map.idle;
  return (
    <span className="flex items-center gap-1.5 rounded-full bg-surfacealt px-2.5 py-1 text-xs font-medium">
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      <span className={s.text}>{s.label}</span>
    </span>
  );
}

function TopBar({ status }) {
  return (
    <header className="safe-top flex items-center justify-between px-3 sm:px-4 py-3 border-b border-outline bg-surface">
      <div className="flex items-center gap-1">
        <BackLink />
        <BrandIcon className="h-6 w-6" />
        <span className="font-display font-bold text-sm text-ink">Text Chat</span>
      </div>
      <StatusChip status={status} />
    </header>
  );
}

function IdleScreen({ onStart }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
      <BrandIcon className="h-14 w-14 animate-bob" />
      <div className="max-w-sm">
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">Text Chat</h1>
        <p className="text-subtle mt-2 text-sm sm:text-base">
          Just messages, nothing else — no camera, no mic, ever. Get matched
          with a random stranger and say hi.
        </p>
      </div>
      <button
        onClick={onStart}
        className="w-full max-w-xs rounded-full bg-blue text-white font-display font-bold text-[15px] py-4
                   shadow-card hover:bg-bluedeep active:scale-[0.99] transition"
      >
        Start text chat
      </button>
      <p className="text-[11px] text-faint">18+ only · Report ends the chat instantly</p>
    </div>
  );
}

function SearchingScreen({ onStop }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-6">
      <GoogleSpinner size={52} />
      <div>
        <h2 className="font-display text-xl font-bold text-ink">Looking for someone to text…</h2>
        <p className="text-subtle mt-1 text-sm">This is usually quick.</p>
      </div>
      <button
        onClick={onStop}
        className="rounded-full border border-outlinestrong text-ink px-6 py-2.5 text-sm font-medium hover:bg-surfacealt transition"
      >
        Cancel
      </button>
    </div>
  );
}

function EndedScreen({ onNext, onStop }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center gap-5">
      <BrandIcon className="h-16 w-16" />
      <h2 className="font-display text-xl font-bold text-ink">Stranger disconnected</h2>
      <div className="flex flex-col sm:flex-row gap-3 w-full max-w-xs sm:max-w-none">
        <button
          onClick={onNext}
          className="rounded-full bg-blue text-white font-display font-bold px-6 py-3 shadow-card hover:bg-bluedeep active:scale-[0.99] transition"
        >
          Find someone new
        </button>
        <button
          onClick={onStop}
          className="rounded-full border border-outlinestrong text-ink px-6 py-3 font-medium hover:bg-surfacealt transition"
        >
          Stop
        </button>
      </div>
    </div>
  );
}

function ReportModal({ open, onClose, onSubmit }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-[2px] p-0 sm:p-4">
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
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-ink text-white text-sm px-4 py-2.5 rounded-full shadow-pop animate-floatup z-40">
      {text}
    </div>
  );
}

export default function TextChatScreen() {
  const chat = useStrangerChat("text");
  const { status } = chat;

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-surface">
      <TopBar status={status} />

      {status === "idle" && <IdleScreen onStart={chat.start} />}
      {status === "searching" && <SearchingScreen onStop={chat.stop} />}
      {status === "ended" && <EndedScreen onNext={chat.next} onStop={chat.stop} />}

      {status === "connected" && (
        <>
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
            {chat.messages.length === 0 && (
              <p className="text-faint text-sm mt-2 text-center">Say hi 👋</p>
            )}
            {chat.messages.map((m) => (
              <div
                key={m.id}
                className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm leading-snug ${
                  m.from === "me" ? "ml-auto bg-blue text-white rounded-br-md" : "bg-surfacealt text-ink rounded-bl-md"
                }`}
              >
                {m.text}
              </div>
            ))}
            {chat.partnerTyping && <p className="text-faint text-xs">stranger is typing…</p>}
            <div ref={chat.chatEndRef} />
          </div>

          <div className="flex items-center gap-2 p-3 border-t border-outline safe-bottom">
            <input
              value={chat.draft}
              onChange={(e) => chat.onDraftChange(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && chat.sendMessage()}
              placeholder="Type a message…"
              className="flex-1 bg-surfacealt border border-outline rounded-full px-4 py-2.5 text-sm text-ink placeholder:text-faint
                         focus:border-blue focus:bg-surface outline-none transition"
            />
            <button
              onClick={chat.sendMessage}
              disabled={!chat.draft.trim()}
              aria-label="Send message"
              className="shrink-0 h-10 w-10 rounded-full bg-blue text-white flex items-center justify-center
                         disabled:opacity-30 disabled:cursor-not-allowed hover:bg-bluedeep active:scale-95 transition"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none">
                <path d="M3 11.5L21 3l-8.5 18-2.5-7.5L3 11.5z" fill="currentColor" />
              </svg>
            </button>
          </div>

          <div className="flex items-center justify-center gap-4 px-4 py-3 border-t border-outline">
            <button
              onClick={chat.next}
              className="rounded-full bg-blue text-white font-display font-bold px-6 py-2.5 text-sm shadow-card hover:bg-bluedeep active:scale-[0.99] transition"
            >
              Next
            </button>
            <button
              onClick={chat.stop}
              className="rounded-full border border-outlinestrong text-ink px-6 py-2.5 text-sm font-medium hover:bg-surfacealt transition"
            >
              Stop
            </button>
            <button
              onClick={chat.openReport}
              aria-label="Report"
              title="Report"
              className="h-10 w-10 rounded-full bg-redsoft text-red flex items-center justify-center hover:bg-red hover:text-white transition"
            >
              ⚑
            </button>
          </div>
        </>
      )}

      <Toast text={chat.toast} />
      <ReportModal open={chat.reportOpen} onClose={chat.closeReport} onSubmit={chat.submitReport} />
    </div>
  );
}
