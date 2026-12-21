"use client";

import { useState } from "react";
import { Check, Copy, Phone } from "lucide-react";

const btn = "inline-flex size-8 items-center justify-center rounded-full text-white";

/** Call (opens the dialer) and Copy number icon buttons. */
export function PhoneButtons({ phone }: { phone: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <span className="inline-flex items-center gap-1.5">
      <a href={`tel:${phone}`} aria-label={`Call ${phone}`} title="Call" className={`${btn} bg-brand hover:bg-brand-dark`}>
        <Phone className="size-4" aria-hidden="true" />
      </a>
      <button
        type="button"
        aria-label={`Copy ${phone}`}
        title={copied ? "Copied" : "Copy number"}
        onClick={() => navigator.clipboard.writeText(phone).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {})}
        className={`${btn} bg-ink hover:bg-neutral-700`}
      >
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
    </span>
  );
}

/** Blue text button that copies the delivery address. */
export function CopyAddressButton({ address }: { address: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={() => navigator.clipboard.writeText(address).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); }).catch(() => {})}
      className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-blue-700"
    >
      {copied ? <Check className="size-3.5" aria-hidden="true" /> : <Copy className="size-3.5" aria-hidden="true" />}
      {copied ? "Copied" : "Copy address"}
    </button>
  );
}
