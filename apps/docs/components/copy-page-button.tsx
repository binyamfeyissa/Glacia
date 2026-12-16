"use client";
import { useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";
export function CopyPageButton({ title, description }: { title: string; description: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className="rd-btn-square press" onClick={async () => {
      try { await navigator.clipboard.writeText(`# ${title}\n\n${description}\n\n${window.location.href}`); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch {}
    }}>
      {copied ? <CheckIcon width={14} height={14} /> : <CopyIcon width={14} height={14} />} Copy page
    </button>
  );
}
