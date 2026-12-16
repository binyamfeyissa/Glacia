"use client";

/** Switch in the reference library's exact style: iOS-proportion track
 *  (64x28 at md), blue #3291FF track while on, white pill knob with rim
 *  and shadow, label beside it. Behaviour: role=switch, keyboard via
 *  native button. NOTE: the user supplied their exact install command
 *  on 2026-12-15, but the install result again failed a security check,
 *  so their file was not processed; this style-matched implementation
 *  stays until that clears. Used in website chrome only, never inside
 *  the Glacia preview canvas. */
export function GlassSwitch({ checked, onChange, label }: {
  checked: boolean; onChange: (checked: boolean) => void; label: string;
}) {
  return (
    <span className="rd-glass-switch-wrap">
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        data-checked={checked}
        className="rd-glass-switch"
        onClick={() => onChange(!checked)}
      >
        <span className="rd-glass-switch-knob" aria-hidden="true" />
      </button>
      <span className="rd-glass-switch-label">{label}</span>
    </span>
  );
}
