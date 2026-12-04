import type { Metadata } from "next";
import { Medallion } from "@/components/illustrations";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { StatementAnalyzer } from "./StatementAnalyzer";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/statements", t.meta.statementsTitle, t.meta.statementsDescription);
}

export default async function StatementsPage(props: LangParams) {
  const { t } = await pageLocale(props);
  return (
    <>
      <PageHeader title={t.statements.title} lead={t.statements.lead} icon={<Medallion kind="statements" className="mt-1 hidden h-16 w-16 sm:inline-flex" />} />
      <StatementAnalyzer />
    </>
  );
}
