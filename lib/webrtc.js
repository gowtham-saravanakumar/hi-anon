// STUN lets two peers discover their public IP/port so they can try
// to connect directly — that alone works for most home networks.
// It does NOT work behind symmetric NATs, most mobile carrier
// networks (CGNAT), or strict corporate/school firewalls — which is
// most phones on mobile data. Those need a TURN server to relay the
// actual audio/video, not just discover addresses.
//
// Default: Open Relay Project's shared public TURN server, so video
// works out of the box with no signup. It's free but rate-limited
// and shared with everyone else using the same default credentials,
// so treat it as a "works for testing and small-scale use" default,
// not a guarantee at higher traffic.
//
// For anything beyond casual use, get your own free TURN credentials
// (20GB/month free) at https://dashboard.metered.ca/signup and set
// them as environment variables — no code changes needed:
//
//   NEXT_PUBLIC_TURN_URLS=turn:standard.relay.metered.ca:80,turn:standard.relay.metered.ca:443?transport=tcp
//   NEXT_PUBLIC_TURN_USERNAME=your-username
//   NEXT_PUBLIC_TURN_CREDENTIAL=your-credential
export function getIceServers() {
  const stun = { urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] };

  const customUrls = process.env.NEXT_PUBLIC_TURN_URLS;
  const customUsername = process.env.NEXT_PUBLIC_TURN_USERNAME;
  const customCredential = process.env.NEXT_PUBLIC_TURN_CREDENTIAL;

  const turn =
    customUrls && customUsername && customCredential
      ? {
          urls: customUrls.split(",").map((u) => u.trim()),
          username: customUsername,
          credential: customCredential,
        }
      : {
          // Open Relay Project shared demo credentials — public and
          // documented at https://openrelayproject.org
          urls: [
            "turn:openrelay.metered.ca:80",
            "turn:openrelay.metered.ca:443",
            "turn:openrelay.metered.ca:443?transport=tcp",
          ],
          username: "openrelayproject",
          credential: "openrelayproject",
        };

  return [stun, turn];
}
