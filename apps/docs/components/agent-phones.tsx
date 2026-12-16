"use client";
import { useEffect, useState } from "react";

const PROMPTS = [
  "Use Glacia to build my app home screen",
  "Use glacia-native for the tab bar and cards",
  "npx glacia add button",
];

export function AgentPhones() {
  const [text, setText] = useState("");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setText(PROMPTS[0]);
      return;
    }
    let prompt = 0, i = 0, deleting = false, timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const full = PROMPTS[prompt];
      i += deleting ? -1 : 1;
      setText(full.slice(0, i));
      let delay = deleting ? 24 : 55;
      if (!deleting && i === full.length) { delay = 2200; deleting = true; }
      else if (deleting && i === 0) { deleting = false; prompt = (prompt + 1) % PROMPTS.length; delay = 450; }
      timer = setTimeout(tick, delay);
    };
    timer = setTimeout(tick, 500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="rd-agent-stage">
      <div className="rd-agent-glow rd-agent-glow-l" aria-hidden="true" />
      <div className="rd-agent-glow rd-agent-glow-r" aria-hidden="true" />
      <div className="rd-agent-phone rd-agent-phone-l">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/template-shots/fit/1.jpg" alt="Glacia Fit mobile template" loading="lazy" />
      </div>
      <div className="rd-agent-phone rd-agent-phone-r">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/template-shots/social/1.jpg" alt="Glacia Social mobile template" loading="lazy" />
      </div>
      <div className="rd-agent-phone rd-agent-phone-c">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/template-shots/wallet/1.jpg" alt="Glacia Wallet mobile template" loading="lazy" />
      </div>
      <div className="rd-agent-term" role="img" aria-label="Terminal: claude in ~/expo-app, typing a prompt to use Glacia">
        <div className="rd-agent-term-head">
          <span className="rd-agent-dot" style={{ background: "#ff5f57" }} />
          <span className="rd-agent-dot" style={{ background: "#febc2e" }} />
          <span className="rd-agent-dot" style={{ background: "#28c840" }} />
          <span className="rd-agent-term-title">✳ claude · ~/expo-app</span>
        </div>
        <div className="rd-agent-term-body" />
        <div className="rd-agent-term-input">
          <span aria-hidden="true">&gt;&nbsp;</span>
          <span>{text}</span>
          <span className="rd-agent-caret" aria-hidden="true" />
        </div>
        <div className="rd-agent-term-foot">? for shortcuts</div>
      </div>
    </div>
  );
}
