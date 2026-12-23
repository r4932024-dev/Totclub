"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { IconChannels, IconFeed, IconProfile } from "./Icons";
import { useStore } from "@/lib/store";

const ITEMS = [
  { href: "/", label: "Лента", Icon: IconFeed },
  { href: "/channels", label: "Каналы", Icon: IconChannels },
  { href: "/profile", label: "Профиль", Icon: IconProfile },
];

export function BottomNav() {
  const pathname = usePathname();
  const { unreadCount } = useStore();
  const activeIndex = ITEMS.findIndex((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href),
  );

  return (
    <nav className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center pb-[env(safe-area-inset-bottom,0px)]">
      <div className="pointer-events-auto w-full max-w-[440px] px-3 pb-3">
        <div className="relative grid grid-cols-3 items-center rounded-[22px] border border-line/80 bg-ink-2/92 px-2 py-2 shadow-[0_18px_40px_-16px_rgba(0,0,0,0.9)] backdrop-blur-xl">
          <span
            aria-hidden
            className="absolute inset-y-1.5 rounded-[16px] bg-surface-2 transition-transform duration-[420ms] [transition-timing-function:cubic-bezier(0.16,1,0.3,1)]"
            style={{
              width: "calc((100% - 16px) / 3)",
              left: 8,
              transform: `translateX(calc(${Math.max(activeIndex, 0)} * 100%))`,
              opacity: activeIndex < 0 ? 0 : 1,
            }}
          />
          {ITEMS.map(({ href, label, Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative z-10 flex flex-col items-center gap-1 rounded-[16px] py-1.5 transition-colors",
                  active ? "text-volt" : "text-muted hover:text-cream",
                )}
              >
                <span className="relative">
                  <Icon
                    width={21}
                    height={21}
                    strokeWidth={active ? 2 : 1.6}
                    className={cn("transition-transform", active && "scale-110")}
                  />
                  {label === "Профиль" && unreadCount > 0 && (
                    <span className="absolute -right-1.5 -top-1 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-flame px-0.5 font-mono text-[8px] font-bold text-white">
                      {unreadCount > 9 ? "9+" : unreadCount}
                    </span>
                  )}
                </span>
                <span
                  className={cn(
                    "font-mono text-[9.5px] uppercase tracking-[0.12em] transition-opacity",
                    active ? "opacity-100" : "opacity-70",
                  )}
                >
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
