import Head from "next/head";
import dynamic from "next/dynamic";
import AgeGate from "@/components/AgeGate";
import useAgeConsent from "@/lib/useAgeConsent";

const TextChatScreen = dynamic(() => import("@/components/TextChatScreen"), { ssr: false });

export default function ChatPage() {
  const { confirmed, checked, confirm } = useAgeConsent();

  return (
    <>
      <Head>
        <title>Text Chat — Hi Anon</title>
        <meta name="description" content="Anonymous random text chat with a stranger. No camera, no mic, no account." />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <meta name="theme-color" content="#4285F4" />
      </Head>

      {checked && !confirmed && <AgeGate onConfirm={confirm} />}
      {checked && confirmed && <TextChatScreen />}
    </>
  );
}
