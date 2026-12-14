import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { FraudScanner } from "./FraudScanner";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/fraud", t.meta.fraudTitle, t.meta.fraudDescription);
}

export default async function FraudPage(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  return (
    <>
      <PageHeader id={`head-fraud-${lang}`} title={t.fraud.title} lead={t.fraud.lead} />
      <FraudScanner />
    </>
  );
}
