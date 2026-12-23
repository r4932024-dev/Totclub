"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { BottomNav } from "./BottomNav";
import { Toasts } from "./Toasts";
import { SheetHost } from "./sheets/SheetHost";

const BARE_ROUTES = ["/search"];

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const bare = BARE_ROUTES.some((r) => pathname.startsWith(r)) || pathname.startsWith("/channel/");

  return (
    <div className="stage-bg relative min-h-dvh w-full overflow-x-hidden">
      <div className="noise-layer" aria-hidden />
      <div className={cn("relative", !bare && "pb-[104px]")}>
        <div className="device">{children}</div>
      </div>
      {!bare && <BottomNav />}
      <SheetHost />
      <Toasts />
    </div>
  );
}
