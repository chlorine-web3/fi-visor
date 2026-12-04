import type { Metadata } from "next";
import { Medallion } from "@/components/illustrations";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { FraudScanner } from "./FraudScanner";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/fraud", t.meta.fraudTitle, t.meta.fraudDescription);
}

export default async function FraudPage(props: LangParams) {
  const { t } = await pageLocale(props);
  return (
    <>
      <PageHeader title={t.fraud.title} lead={t.fraud.lead} icon={<Medallion kind="fraud" className="mt-1 hidden h-16 w-16 sm:inline-flex" />} />
      <FraudScanner />
    </>
  );
}
