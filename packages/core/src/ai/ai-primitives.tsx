"use client";

import { cx } from "../internal/cx";

/**
 * A shimmering placeholder for text that has not arrived.
 *
 * Renders the same number of visual lines as the final text is expected to
 * occupy, so the layout does not jump when the real content replaces it.
 */
export function Shimmer({
  lines = 3,
  className,
  label = "Loading content",
}: {
  lines?: number;
  className?: string;
  label?: string;
}) {
  return (
    <div className={cx("gl-shimmer", className)} role="status" aria-label={label}>
      {Array.from({ length: lines }, (_, i) => (
        <span
          key={i}
          className="gl-shimmer-line"
          // The last line is short so the block reads as a paragraph, not a box.
          style={{ width: i === lines - 1 ? "62%" : "100%" }}
        />
      ))}
    </div>
  );
}

/** A single step in a plan, with its own state. */
export interface PlanStep {
  id: string;
  title: string;
  detail?: string;
  status: "pending" | "running" | "done" | "failed";
}

export interface PlanProps {
  title?: string;
  steps: PlanStep[];
  className?: string;
}

/**
 * An ordered list of steps a model intends to take.
 *
 * Each step states its own status so a running plan is legible while it is
 * still incomplete, rather than appearing blank until everything finishes.
 */
export function Plan({ title = "Plan", steps, className }: PlanProps) {
  const done = steps.filter((step) => step.status === "done").length;

  return (
    <div className={cx("gl-glass gl-plan", className)}>
      <div className="gl-plan-head">
        <span className="gl-plan-title">{title}</span>
        <span className="gl-plan-count">
          {done}/{steps.length}
        </span>
      </div>

      <ol className="gl-plan-steps">
        {steps.map((step) => (
          <li key={step.id} className="gl-plan-step" data-status={step.status}>
            <span className="gl-plan-marker" aria-hidden>
              {step.status === "done" ? "✓" : step.status === "failed" ? "!" : ""}
            </span>
            <span className="gl-plan-copy">
              <span className="gl-plan-step-title">{step.title}</span>
              {step.detail && <span className="gl-plan-step-detail">{step.detail}</span>}
            </span>
            <span className="gl-plan-status">{step.status}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
