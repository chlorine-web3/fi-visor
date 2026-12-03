import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { FraudScanner } from "./FraudScanner";

export const metadata: Metadata = {
  title: "Transaction fraud scan",
  description: "Screen a transaction ledger with Benford's Law, duplicate, threshold-avoidance, outlier, round-amount and weekend tests.",
};

export default function FraudPage() {
  return (
    <>
      <PageHeader
        title="Transaction fraud scan"
        lead="Upload a ledger, expense report or payments export. Fi-Visor runs the forensic-accounting tests auditors use to decide which transactions to examine first."
      />
      <FraudScanner />
    </>
  );
}
