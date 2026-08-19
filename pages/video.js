import Head from "next/head";
import dynamic from "next/dynamic";
import AgeGate from "@/components/AgeGate";
import useAgeConsent from "@/lib/useAgeConsent";

// WebRTC/socket code touches browser-only APIs (getUserMedia, RTCPeerConnection),
// so it must never run during server-side rendering.
const VideoCallScreen = dynamic(() => import("@/components/VideoCallScreen"), { ssr: false });

export default function VideoPage() {
  const { confirmed, checked, confirm } = useAgeConsent();

  return (
    <>
      <Head>
        <title>Video Chat — Hi Anon</title>
        <meta name="description" content="Face-to-face random video chat with a stranger. No account, nothing recorded." />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#202124" />
      </Head>

      {checked && !confirmed && <AgeGate onConfirm={confirm} />}
      {checked && confirmed && <VideoCallScreen />}
    </>
  );
}
