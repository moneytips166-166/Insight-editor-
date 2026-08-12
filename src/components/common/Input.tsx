import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  /** Small text rendered inside the field (e.g. "@") */
  prefix?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, error, prefix, className = "", ...rest },
  ref
) {
  return (
    <label className={`block w-full ${className}`}>
      {label && <span className="mb-1.5 block text-xs font-semibold text-secondary-ink">{label}</span>}
      <span className="relative block">
        {prefix && (
          <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-quaternary">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          className={`w-full rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-sm text-primary
            placeholder:text-quaternary outline-none transition-colors duration-200
            focus:border-accent/60 focus:ring-2 focus:ring-accent/15
            ${prefix ? "pl-9" : ""}
            ${error ? "border-red-500" : ""}`}
          {...rest}
        />
      </span>
      {error && <span className="mt-1 block text-xs text-red-500">{error}</span>}
    </label>
  );
});

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  { label, className = "", ...rest },
  ref
) {
  return (
    <label className={`block w-full ${className}`}>
      {label && <span className="mb-1.5 block text-xs font-semibold text-secondary-ink">{label}</span>}
      <textarea
        ref={ref}
        className={`w-full resize-y rounded-lg border border-border bg-secondary px-3.5 py-2.5 text-sm text-primary
          placeholder:text-quaternary outline-none transition-colors duration-200
          focus:border-accent/60 focus:ring-2 focus:ring-accent/15`}
        {...rest}
      />
    </label>
  );
});
