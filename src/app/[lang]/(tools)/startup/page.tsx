import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { StartupAnalyzer } from "./StartupAnalyzer";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/startup", t.meta.startupTitle, t.meta.startupDescription);
}

export default async function StartupPage(props: LangParams) {
  const { t } = await pageLocale(props);
  return (
    <>
      <PageHeader title={t.startup.title} lead={t.startup.lead} />
      <StartupAnalyzer />
    </>
  );
}
