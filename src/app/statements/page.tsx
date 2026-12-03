import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { StatementAnalyzer } from "./StatementAnalyzer";

export const metadata: Metadata = {
  title: "Statement forensics",
  description: "Beneish M-Score for earnings manipulation and Altman Z''-Score for financial distress, from two years of financial statements.",
};

export default function StatementsPage() {
  return (
    <>
      <PageHeader
        title="Financial statement forensics"
        lead="Test two years of financial statements for signs of earnings manipulation (Beneish M-Score) and financial distress (Altman Z″-Score)."
      />
      <StatementAnalyzer />
    </>
  );
}
