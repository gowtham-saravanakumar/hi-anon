import { useState } from "react";
import { BrandIcon } from "@/components/BrandMark";

const RULES = [
  "You must be 18 or older to use Hi Anon.",
  "No nudity, sexual content, or sexual solicitation — ever, no exceptions.",
  "No harassment, hate speech, threats, or targeting other people.",
  "Never share your phone number, address, financial details, or other contact info with a stranger.",
  "If someone makes you uncomfortable, use Report — it ends the chat immediately.",
];

export default function AgeGate({ onConfirm }) {
  const [checked, setChecked] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-ink/40 backdrop-blur-[2px] p-0 sm:p-4">
      <div className="w-full sm:max-w-md rounded-t-3xl sm:rounded-2xl bg-surface shadow-elevated p-6 sm:p-8 animate-floatup max-h-[92vh] overflow-y-auto">
        <div className="flex items-center gap-2.5 mb-1">
          <BrandIcon className="h-9 w-9" />
          <span className="font-display font-extrabold text-lg text-ink">Hi Anon</span>
        </div>

        <h1 className="font-display text-xl sm:text-2xl font-bold text-ink mt-3">
          Before you say hi
        </h1>
        <p className="text-sm text-subtle mt-2 leading-relaxed">
          Hi Anon connects you to a random person for a live video or text
          chat. Nothing is recorded or saved. A few ground rules first:
        </p>

        <ul className="mt-4 space-y-2.5">
          {RULES.map((rule) => (
            <li key={rule} className="flex gap-2.5 text-sm text-ink">
              <span className="mt-0.5 h-1.5 w-1.5 rounded-full bg-blue shrink-0 translate-y-1" />
              <span>{rule}</span>
            </li>
          ))}
        </ul>

        <label className="mt-5 flex items-start gap-3 cursor-pointer select-none rounded-xl border border-outline p-3 hover:bg-surfacealt transition">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-blue"
          />
          <span className="text-sm text-ink">I'm 18 or older and I agree to these rules.</span>
        </label>

        <button
          type="button"
          disabled={!checked}
          onClick={onConfirm}
          className="mt-5 w-full rounded-full bg-blue text-white font-display font-bold text-[15px] py-3.5
                     shadow-card disabled:opacity-35 disabled:cursor-not-allowed disabled:shadow-none
                     enabled:hover:bg-bluedeep enabled:active:scale-[0.99] transition"
        >
          Continue
        </button>

        <p className="mt-3 text-xs text-faint text-center">
          Breaking the rules gets you disconnected and reported.
        </p>
      </div>
    </div>
  );
}
