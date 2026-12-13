import type { ReactNode } from "react";
import { ToolTabs } from "@/components/ToolTabs";

export default function ToolsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="relative isolate">
      {/* A morning-sky band behind the floating header and the page title */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[34rem] bg-[linear-gradient(180deg,#dcebff_0%,#eaf6ef_55%,var(--page)_100%)]" aria-hidden="true" />
      <div className="mx-auto w-full max-w-7xl px-5 pb-20 pt-28 sm:px-8 sm:pt-32">
        <ToolTabs />
        {children}
      </div>
    </div>
  );
}
