"use client";

import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { IconClose } from "./Icons";

export function Sheet({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  size = "auto",
  tone = "default",
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "auto" | "tall" | "full";
  tone?: "default" | "danger";
}) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => setVisible(true));
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        cancelAnimationFrame(raf);
        document.body.style.overflow = prev;
      };
    }
    setVisible(false);
    const t = window.setTimeout(() => setMounted(false), 320);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  const maxH =
    size === "full" ? "min(100dvh,100%)" : size === "tall" ? "88%" : "min(86%,760px)";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center" aria-hidden={!open}>
      <button
        aria-label="Закрыть"
        data-open={visible}
        onClick={onClose}
        className="sheet-backdrop absolute inset-0 bg-black/68 backdrop-blur-[3px]"
      />
      <div
        role="dialog"
        aria-modal="true"
        className={cn(
          "sheet-panel pointer-events-auto relative flex w-full max-w-[440px] flex-col overflow-hidden border border-line bg-ink-2",
          "rounded-t-[26px]",
          size === "full" && "rounded-none",
        )}
        data-open={visible}
        style={{ height: maxH, maxHeight: maxH }}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[130px] bg-[radial-gradient(80%_100%_at_50%_0%,rgba(122,108,255,0.18),transparent_70%)]" />
        <div className="relative flex items-start gap-3 border-b border-line/70 px-4 pb-3 pt-3">
          <div className="min-w-0 flex-1">
            {title && (
              <h2
                className={cn(
                  "font-display truncate text-[17px] font-extrabold leading-tight",
                  tone === "danger" ? "text-flame" : "text-cream",
                )}
              >
                {title}
              </h2>
            )}
            {subtitle && <p className="mt-1 text-xs leading-snug text-muted">{subtitle}</p>}
          </div>
          <button
            onClick={onClose}
            aria-label="Закрыть окно"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-cream active:scale-95"
          >
            <IconClose width={17} height={17} />
          </button>
        </div>

        <div
          data-sheet-scroll
          className="no-scrollbar relative flex-1 overflow-y-auto overscroll-contain px-4 py-4"
        >
          {children}
        </div>

        {footer && (
          <div className="safe-bottom relative border-t border-line/70 bg-ink-2/95 px-4 pt-3 backdrop-blur">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  counter,
  children,
}: {
  label: string;
  hint?: string;
  counter?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-muted">
          {label}
        </span>
        {counter && <span className="font-mono text-[10px] text-muted/70 tnum">{counter}</span>}
      </span>
      <span className="mt-1.5 block">{children}</span>
      {hint && <span className="mt-1.5 block text-[11px] leading-snug text-muted/80">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[15px] text-cream outline-none transition placeholder:text-muted/60 focus:border-iris/70 focus:bg-surface-2 focus:ring-4 focus:ring-iris/15";

export function PrimaryButton({
  children,
  onClick,
  disabled,
  tone = "volt",
  type = "button",
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  tone?: "volt" | "iris" | "flame" | "ghost";
  type?: "button" | "submit";
  className?: string;
}) {
  const tones: Record<string, string> = {
    volt: "bg-volt text-ink hover:bg-[#e2ff77] shadow-[0_10px_30px_-12px_rgba(214,255,75,0.8)]",
    iris: "bg-iris text-white hover:bg-[#8b7dff] shadow-[0_10px_30px_-12px_rgba(122,108,255,0.9)]",
    flame: "bg-flame text-white hover:bg-[#ff7d54] shadow-[0_10px_30px_-12px_rgba(255,106,61,0.9)]",
    ghost: "border border-line bg-surface text-cream hover:bg-surface-2",
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex w-full items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-[15px] font-extrabold transition active:scale-[0.98]",
        tones[tone],
        disabled && "pointer-events-none opacity-40",
        className,
      )}
    >
      {children}
    </button>
  );
}
