import { useEffect, useState } from "react";

const CONSENT_KEY = "hianon_age_ok_v1";

export default function useAgeConsent() {
  const [confirmed, setConfirmed] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setConfirmed(window.localStorage.getItem(CONSENT_KEY) === "1");
    setChecked(true);
  }, []);

  function confirm() {
    window.localStorage.setItem(CONSENT_KEY, "1");
    setConfirmed(true);
  }

  return { confirmed, checked, confirm };
}
