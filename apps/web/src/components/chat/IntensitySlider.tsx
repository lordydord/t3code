import { useGT } from "gt-react";
import type { CSSProperties } from "react";

import { cn } from "~/lib/utils";

interface IntensityChoice {
  id: string;
  label: string;
  description?: string | undefined;
  isDefault?: boolean | undefined;
}

/** Each model family keeps its own colour, in the style of the Codex native selector (Luna, Terra, Sol). */
export function modelAccentColor(provider: string, model: string | null | undefined): string {
  const id = (model ?? "").toLowerCase();
  if (provider === "codex" || id.startsWith("gpt")) {
    if (id.includes("luna")) return "#9c8cff";
    if (id.includes("terra")) return "#62c1b5";
    if (id.includes("sol")) return "#f0a248";
    if (id.includes("mini") || id.includes("spark")) return "#77a7ff";
    return "#10a37f";
  }
  if (provider === "claudeAgent" || id.includes("claude")) {
    if (id.includes("haiku")) return "#d6b37e";
    if (id.includes("sonnet")) return "#e58f5f";
    if (id.includes("fable")) return "#e46a8c";
    return "#d97757";
  }
  if (provider === "antigravity" || id.includes("gemini")) {
    if (id.includes("flash")) return "#5fb3f6";
    return "#6d8cff";
  }
  return "var(--color-primary)";
}

/**
 * Reasoning levels as one slider: drag or use the arrow keys. A native range input sits over
 * the drawn track, so keyboard and screen readers get a real slider.
 */
export function IntensitySlider(props: {
  label: string;
  choices: ReadonlyArray<IntensityChoice>;
  value: string | null | undefined;
  accent: string;
  disabled?: boolean;
  onPick: (id: string) => void;
}) {
  const gt = useGT();
  const { choices } = props;
  const found = choices.findIndex((choice) => choice.id === props.value);
  const index = found === -1 ? 0 : found;
  const current = found === -1 ? null : choices[found];
  const last = Math.max(choices.length - 1, 1);
  const percent = (index / last) * 100;
  const style = { "--intensity": props.accent, "--intensity-pct": `${percent}%` } as CSSProperties;

  return (
    <div className="flex flex-col gap-2 px-2 pt-1 pb-2" style={style}>
      <div className="flex items-baseline justify-between gap-2">
        <span
          className="truncate font-semibold text-sm transition-colors duration-200"
          style={{ color: found === -1 ? undefined : "var(--intensity)" }}
        >
          {current?.label ?? ""}
        </span>
        {current?.isDefault ? (
          <span className="shrink-0 text-muted-foreground/70 text-xs">
            {gt({ context: "marks the default option" })`Default`}
          </span>
        ) : null}
      </div>
      <div
        className={cn(
          "relative h-6 rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset",
          props.disabled && "opacity-50",
        )}
      >
        <div className="absolute inset-x-2 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-foreground/10" />
        <div
          className="absolute top-1/2 left-2 h-1.5 -translate-y-1/2 rounded-full transition-[width] duration-200 ease-out"
          style={{
            width: "calc((100% - 1rem) * var(--intensity-pct) / 100%)",
            background:
              "linear-gradient(90deg, color-mix(in srgb, var(--intensity) 45%, white), var(--intensity))",
            boxShadow: "0 0 10px color-mix(in srgb, var(--intensity) 45%, transparent)",
          }}
        />
        {choices.map((choice, stop) => (
          <span
            key={choice.id}
            aria-hidden="true"
            className={cn(
              "absolute top-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full",
              stop <= index ? "bg-white/70" : "bg-foreground/25",
            )}
            style={{ left: `calc(0.5rem + (100% - 1rem) * ${stop / last})` }}
          />
        ))}
        <span
          aria-hidden="true"
          className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-[left] duration-200 ease-out"
          style={{
            left: "calc(0.5rem + (100% - 1rem) * var(--intensity-pct) / 100%)",
            background: "var(--intensity)",
            boxShadow: `0 0 ${6 + index * 3}px color-mix(in srgb, var(--intensity) 70%, transparent)`,
          }}
        />
        <input
          type="range"
          min={0}
          max={choices.length - 1}
          step={1}
          value={index}
          disabled={props.disabled}
          aria-label={props.label}
          aria-valuetext={current?.label}
          data-effort-level={current?.label ?? ""}
          className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
          onKeyDown={(event) => {
            // The column sends Left back to the model list; on the slider every arrow steps it.
            if (event.key.startsWith("Arrow")) event.stopPropagation();
          }}
          onChange={(event) => {
            const next = choices[Number(event.currentTarget.value)];
            if (next && next.id !== props.value) props.onPick(next.id);
          }}
        />
      </div>
      <div className="flex justify-between text-muted-foreground text-xs">
        <span className="truncate">{choices[0]?.label}</span>
        <span className="truncate">{choices.at(-1)?.label}</span>
      </div>
    </div>
  );
}
