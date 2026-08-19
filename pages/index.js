import Head from "next/head";
import Link from "next/link";
import { useState } from "react";
import AgeGate from "@/components/AgeGate";
import { BrandLogo } from "@/components/BrandMark";
import DeveloperCredits from "@/components/DeveloperCredits";
import useAgeConsent from "@/lib/useAgeConsent";

function ModeCard({ href, emoji, title, blurb, accent }) {
  return (
    <Link
      href={href}
      className={`group flex-1 rounded-2xl border border-outline bg-surface p-6 sm:p-7 shadow-card
                  hover:shadow-elevated hover:border-outlinestrong transition
                  flex flex-col items-start gap-3`}
    >
      <span
        className={`h-12 w-12 rounded-xl flex items-center justify-center text-2xl ${accent}`}
        aria-hidden="true"
      >
        {emoji}
      </span>
      <div>
        <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
        <p className="text-subtle text-sm mt-1">{blurb}</p>
      </div>
      <span className="mt-auto text-sm font-semibold text-blue group-hover:text-bluedeep transition">
        Start →
      </span>
    </Link>
  );
}

export default function Home() {
  const { confirmed, checked, confirm } = useAgeConsent();
  const [aboutOpen, setAboutOpen] = useState(false);

  return (
    <>
      <Head>
        <title>Hi Anon — someone new is on the line</title>
        <meta
          name="description"
          content="Hi Anon connects you to a random stranger for a live video or text chat. No account, nothing recorded."
        />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <meta name="theme-color" content="#4285F4" />
        <meta name="google-site-verification" content="FTCjPK7q39HT8cXZ4MJfEEACZ0jOzrPb2jyJ_RSUETg" />
      </Head>

      {checked && !confirmed && <AgeGate onConfirm={confirm} />}

      {checked && confirmed && (
        <div className="min-h-[100dvh] w-full flex flex-col bg-surface">
          <header className="safe-top flex items-center justify-between px-4 sm:px-6 py-3 border-b border-outline">
            <BrandLogo className="h-6 sm:h-7" />
            <button
              onClick={() => setAboutOpen(true)}
              className="h-8 w-8 rounded-full flex items-center justify-center text-faint hover:text-ink hover:bg-surfacealt transition"
              aria-label="About Hi Anon"
              title="About"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 11v5.5" strokeLinecap="round" />
                <circle cx="12" cy="7.75" r="0.9" fill="currentColor" stroke="none" />
              </svg>
            </button>
          </header>

          <main className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 py-10 gap-8">
            <div className="text-center max-w-md">
              <BrandLogo className="h-10 sm:h-12 mx-auto mb-4 animate-bob" />
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
                Someone new is on the line
              </h1>
              <p className="text-subtle mt-2 text-sm sm:text-base">
                Pick how you want to talk. No account, no history — just say hi.
              </p>
            </div>

            <div className="w-full max-w-xl flex flex-col sm:flex-row gap-4">
              <ModeCard
                href="/video"
                emoji="🎥"
                title="Video Chat"
                blurb="Face-to-face with a random stranger, full screen."
                accent="bg-bluesoft text-blue"
              />
              <ModeCard
                href="/chat"
                emoji="💬"
                title="Text Chat"
                blurb="Just messages — no camera, no mic, ever."
                accent="bg-greensoft text-green"
              />
            </div>

            <div className="pt-2 w-full max-w-xs">
              <p className="text-center text-[11px] text-faint mb-6">
                18+ only · Never share contact or financial info · Report ends the chat instantly
              </p>
              <div className="pt-4 border-t border-outline">
                <DeveloperCredits variant="footer" />
              </div>
            </div>
          </main>
        </div>
      )}

      {aboutOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-[2px] p-0 sm:p-4">
          <div className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-surface shadow-elevated p-6 sm:p-7 animate-floatup">
            <div className="flex items-center gap-2.5 mb-1">
              <BrandLogo className="h-6" />
            </div>
            <p className="text-sm text-subtle mt-2">
              Instant, anonymous video &amp; text chat with a random stranger.
              No account, nothing saved.
            </p>
            <div className="mt-6 pt-5 border-t border-outline">
              <DeveloperCredits variant="about" />
            </div>
            <button
              onClick={() => setAboutOpen(false)}
              className="mt-6 w-full text-center text-sm font-medium text-subtle hover:text-ink py-2 transition"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}
