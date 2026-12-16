import { forwardRef, type TextareaHTMLAttributes } from "react";
import { cx } from "./internal/cx";

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

/**
 * A glass field. The glass host is the wrapper: a `<textarea>` cannot
 * contain the glass canvas, so glass on the textarea itself never drew.
 * The textarea sits transparent inside, exactly as Input's field does.
 * `className` and `style` land on the wrapper (the visible surface);
 * every other prop, and the ref, go to the textarea.
 */
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { className, style, error, disabled, ...props },
  ref,
) {
  return (
    <div
      className={cx("gl-glass gl-textarea", className)}
      style={style}
      data-error={error ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      suppressHydrationWarning
    >
      <textarea
        ref={ref}
        disabled={disabled}
        aria-invalid={error ? true : undefined}
        className="gl-textarea-field"
        data-error={error ? "" : undefined}
        {...props}
      />
    </div>
  );
});
