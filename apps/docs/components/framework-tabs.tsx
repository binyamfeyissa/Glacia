"use client";
import { useRouter } from "next/navigation";
import { GlassTabs } from "./liquid-glass/glass-tabs";
import { CodeIcon, PhoneIcon } from "./icons";
import type { Platform } from "../data/platforms";

/** Sidebar Framework switcher: a tab control (their GlassTabs), Web | Mobile. */
export function FrameworkTabs({ platform }: { platform: Platform }) {
  const router = useRouter();
  return (
    <GlassTabs
      aria-label="Framework"
      size="md"
      className="rd-fw-tabs"
      value={platform}
      onValueChange={(v) => router.push(v === "web" ? "/platform/web/components" : "/platform/mobile/components")}
      options={[
        { value: "web", label: "Web", icon: <CodeIcon width={15} height={15} /> },
        { value: "mobile", label: "Mobile", icon: <PhoneIcon width={15} height={15} /> },
      ]}
    />
  );
}
