import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { StatementAnalyzer } from "./StatementAnalyzer";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/statements", t.meta.statementsTitle, t.meta.statementsDescription);
}

export default async function StatementsPage(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  return (
    <>
      <PageHeader id={`head-statements-${lang}`} title={t.statements.title} lead={t.statements.lead} />
      <StatementAnalyzer />
    </>
  );
}
