"use client";

/** Switch in the reference library's exact style: iOS-proportion track
 *  (64x28 at md), blue #3291FF track while on, white pill knob with rim
 *  and shadow, label beside it. Behaviour: role=switch, keyboard via
 *  native button. NOTE: installing their Switch verbatim via the shadcn
 *  registry was blocked by a security check on the install result, so
 *  this is a style-matched implementation pending user approval to
 *  install theirs. */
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
