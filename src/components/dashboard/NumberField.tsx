import { useEffect, useId, useState } from "react";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface NumberFieldProps {
  label: string;
  unit?: string;
  value: number;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  hint?: string;
  className?: string;
}

/** Numeric input that keeps the typed text, and only reports valid in-range numbers. */
export function NumberField({
  label,
  unit,
  value,
  onChange,
  min,
  max,
  step = 0.1,
  hint,
  className,
}: NumberFieldProps) {
  const id = useId();
  const [text, setText] = useState(String(value));

  useEffect(() => {
    setText((t) => (Number(t) === value && t.trim() !== "" ? t : String(value)));
  }, [value]);

  const n = Number(text);
  const valid =
    text.trim() !== "" &&
    Number.isFinite(n) &&
    (min === undefined || n >= min) &&
    (max === undefined || n <= max);

  const range =
    min !== undefined && max !== undefined
      ? `Allowed ${min} to ${max}`
      : min !== undefined
        ? `Minimum ${min}`
        : undefined;

  return (
    <div className={className}>
      <label htmlFor={id} className="hud-label mb-1.5 block">
        {label}
      </label>
      <div className="relative">
        <Input
          id={id}
          type="number"
          inputMode="decimal"
          value={text}
          min={min}
          max={max}
          step={step}
          aria-invalid={!valid}
          onChange={(e) => {
            const t = e.target.value;
            setText(t);
            const v = Number(t);
            if (
              t.trim() !== "" &&
              Number.isFinite(v) &&
              (min === undefined || v >= min) &&
              (max === undefined || v <= max)
            ) {
              onChange(v);
            }
          }}
          onBlur={() => {
            if (!valid) setText(String(value));
          }}
          className={cn(
            "readout h-10 bg-muted/40 pr-16 text-base",
            !valid && "border-destructive focus-visible:ring-destructive",
          )}
        />
        {unit && (
          <span className="readout pointer-events-none absolute inset-y-0 right-3 flex items-center text-xs text-muted-foreground">
            {unit}
          </span>
        )}
      </div>
      {!valid ? (
        <p className="mt-1 text-xs text-destructive">{range ?? "Enter a number"}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
