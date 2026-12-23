"use client";

import { cn } from "@/lib/utils";
import { useStore } from "@/lib/store";

const TONES: Record<string, { border: string; text: string; glow: string }> = {
  volt: { border: "border-volt/45", text: "text-volt", glow: "shadow-[0_0_36px_-10px_rgba(214,255,75,0.75)]" },
  flame: { border: "border-flame/45", text: "text-flame", glow: "shadow-[0_0_36px_-10px_rgba(255,106,61,0.8)]" },
  iris: { border: "border-iris/45", text: "text-[#b3a9ff]", glow: "shadow-[0_0_36px_-10px_rgba(122,108,255,0.8)]" },
  aqua: { border: "border-aqua/45", text: "text-aqua", glow: "shadow-[0_0_36px_-10px_rgba(53,224,208,0.75)]" },
};

export function Toasts() {
  const { toasts, dismissToast } = useStore();
  if (!toasts.length) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex justify-center">
      <div className="flex w-full max-w-[440px] flex-col items-center gap-2 px-4 pb-28">
        {toasts.map((t) => {
          const tone = TONES[t.tone] ?? TONES.volt;
          return (
            <button
              key={t.id}
              onClick={() => dismissToast(t.id)}
              className={cn(
                "toast-in pointer-events-auto flex w-full items-center gap-3 rounded-2xl border bg-ink-2/95 px-4 py-3 text-left backdrop-blur-xl",
                tone.border,
                tone.glow,
              )}
            >
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-line bg-surface text-base",
                  tone.text,
                )}
              >
                {t.icon ?? "✦"}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate font-display text-[13.5px] font-bold", tone.text)}>
                  {t.text}
                </span>
                {t.hint && <span className="mt-0.5 block truncate text-[11.5px] text-muted">{t.hint}</span>}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
