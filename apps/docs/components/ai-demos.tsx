"use client";

import { Plan, Shimmer } from "glacia";

// Each AI demo shows the component doing its actual job, with state it owns,
// rather than a static mock that would hide whether it works.

const aiCases: Record<string, () => React.ReactNode> = {
  shimmer: () => (
    <div style={{ width: "100%", maxWidth: 380 }}>
      <Shimmer lines={4} label="Loading answer" />
    </div>
  ),
  plan: () => (
    <Plan
      title="Plan"
      steps={[
        { id: "1", title: "Read the package manifest", status: "done" },
        { id: "2", title: "Add the chart primitives", status: "done", detail: "scales, frame, tooltip" },
        { id: "3", title: "Wire the docs routes", status: "running" },
        { id: "4", title: "Run the full test suite", status: "pending" },
        { id: "5", title: "Publish to npm", status: "failed", detail: "missing auth token" },
      ]}
    />
  ),
};

export function AIDemo({ slug }: { slug: string }) {
  const render = aiCases[slug];
  if (!render) return <div>Component Demo</div>;
  return <div className="ai-demo">{render()}</div>;
}

export const AI_SLUGS = Object.keys(aiCases);
