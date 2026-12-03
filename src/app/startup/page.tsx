import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { StartupAnalyzer } from "./StartupAnalyzer";

export const metadata: Metadata = {
  title: "Startup health",
  description: "Runway, burn multiple, LTV:CAC, CAC payback, Rule of 40 and a 36-month cash projection.",
};

export default function StartupPage() {
  return (
    <>
      <PageHeader
        title="Startup financial health"
        lead="Enter a startup's monthly figures to see runway, capital efficiency and unit economics against common venture benchmarks."
      />
      <StartupAnalyzer />
    </>
  );
}
