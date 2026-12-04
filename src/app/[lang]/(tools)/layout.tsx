import type { ReactNode } from "react";
import { ToolTabs } from "@/components/ToolTabs";

export default function ToolsLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-8 sm:py-8">
      <ToolTabs />
      {children}
    </div>
  );
}
