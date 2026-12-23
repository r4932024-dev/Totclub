"use client";

import { cn } from "@/lib/utils";
import { IconPlus } from "./Icons";

export function Fab({
  onClick,
  label = "Создать",
  className,
}: {
  onClick: () => void;
  label?: string;
  className?: string;
}) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[env(safe-area-inset-bottom,0px)]">
      <div className="relative h-0 w-full max-w-[440px]">
        <button
          onClick={onClick}
          aria-label={label}
          className={cn(
            "pointer-events-auto group absolute bottom-[92px] right-4 flex items-center gap-2 rounded-full py-3.5 pl-4 pr-5",
            "bg-gradient-to-br from-volt to-[#8ee05a] text-ink shadow-[0_18px_40px_-14px_rgba(214,255,75,0.85)]",
            "transition active:scale-95 hover:shadow-[0_22px_48px_-12px_rgba(214,255,75,0.95)]",
            className,
          )}
        >
          <span className="pulse-ring grid h-6 w-6 place-items-center rounded-full">
            <IconPlus width={20} height={20} strokeWidth={2.6} />
          </span>
          <span className="font-display text-[12.5px] font-extrabold uppercase tracking-[0.06em]">
            {label}
          </span>
        </button>
      </div>
    </div>
  );
}
