import { useGT } from "gt-react";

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

/** Fixed ember spread (no randomness in render): height in the bar, speed factor, start phase. */
const EMBERS = [
  { id: 0, top: 30, speed: 1, phase: 0.05, twinkle: 1.1 },
  { id: 1, top: 65, speed: 1.25, phase: 0.55, twinkle: 1.6 },
  { id: 2, top: 45, speed: 0.85, phase: 0.3, twinkle: 1.3 },
  { id: 3, top: 20, speed: 1.1, phase: 0.8, twinkle: 0.9 },
  { id: 4, top: 75, speed: 0.95, phase: 0.15, twinkle: 1.4 },
  { id: 5, top: 50, speed: 1.35, phase: 0.65, twinkle: 1.2 },
  { id: 6, top: 35, speed: 0.9, phase: 0.42, twinkle: 1.7 },
  { id: 7, top: 60, speed: 1.15, phase: 0.92, twinkle: 1 },
  { id: 8, top: 25, speed: 1.05, phase: 0.25, twinkle: 1.5 },
  { id: 9, top: 70, speed: 0.8, phase: 0.72, twinkle: 1.25 },
  { id: 10, top: 40, speed: 1.2, phase: 0.36, twinkle: 0.95 },
  { id: 11, top: 55, speed: 1, phase: 0.86, twinkle: 1.35 },
  { id: 12, top: 30, speed: 1.3, phase: 0.12, twinkle: 1.15 },
  { id: 13, top: 62, speed: 0.88, phase: 0.6, twinkle: 1.45 },
  { id: 14, top: 48, speed: 1.08, phase: 0.48, twinkle: 1.05 },
  { id: 15, top: 22, speed: 0.97, phase: 0.98, twinkle: 1.55 },
];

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
  const intensity = index / last;
  // Pale at the low end, the model's full colour at the top.
  const color = `color-mix(in srgb, ${props.accent} ${Math.round(35 + intensity * 65)}%, white)`;
  const thumbLeft = `calc(0.625rem + (100% - 1.25rem) * ${intensity})`;
  // Embers drift faster and thicker the harder the model thinks.
  const emberSeconds = 4.5 - intensity * 3.3;
  const embers = EMBERS.slice(0, 4 + Math.round(intensity * (EMBERS.length - 4)));

  return (
    <div className="flex flex-col gap-2 px-2 pt-1 pb-2">
      <div className="flex items-baseline justify-between gap-2">
        <span
          className="truncate font-semibold text-sm transition-colors duration-300"
          style={{ color: found === -1 ? undefined : color }}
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
          "relative h-7 rounded-full has-focus-visible:ring-2 has-focus-visible:ring-ring has-focus-visible:ring-inset",
          props.disabled && "opacity-50",
        )}
      >
        <div className="absolute inset-x-2.5 top-1/2 h-3 -translate-y-1/2 overflow-hidden rounded-full bg-foreground/10">
          <div
            className="absolute inset-y-0 left-0 overflow-hidden rounded-full transition-[width,background,box-shadow] duration-300 ease-out"
            style={{
              width: `${intensity * 100}%`,
              background: `linear-gradient(90deg, color-mix(in srgb, ${props.accent} 25%, white), ${color})`,
            }}
          >
            {embers.map((ember) => (
              <span
                key={ember.id}
                aria-hidden="true"
                data-intensity-ember
                className="absolute inset-0"
                style={{
                  animation: `t3-intensity-ember-drift ${emberSeconds * ember.speed}s linear infinite`,
                  animationDelay: `${-ember.phase * emberSeconds * ember.speed}s`,
                }}
              >
                <span
                  data-intensity-ember
                  className="absolute size-[3px] rounded-full bg-white"
                  style={{
                    left: "100%",
                    top: `${ember.top}%`,
                    boxShadow: "0 0 4px white",
                    animation: `t3-intensity-ember-twinkle ${ember.twinkle}s ease-in-out infinite`,
                    animationDelay: `${-ember.phase * ember.twinkle}s`,
                  }}
                />
              </span>
            ))}
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-2.5 top-1/2 h-3 -translate-y-1/2 rounded-full transition-[box-shadow] duration-300"
          style={{
            width: `calc((100% - 1.25rem) * ${intensity})`,
            boxShadow: `0 0 ${4 + intensity * 16}px color-mix(in srgb, ${props.accent} ${Math.round(intensity * 70)}%, transparent)`,
          }}
        />
        <span
          aria-hidden="true"
          className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white transition-[left,background,box-shadow] duration-300 ease-out"
          style={{
            left: thumbLeft,
            background: color,
            boxShadow: `0 0 ${6 + intensity * 14}px ${color}`,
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
