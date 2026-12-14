import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { pageLocale, pageMetadata, type LangParams } from "@/i18n/page";
import { UmkmCheck } from "./UmkmCheck";

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  const { lang, t } = await pageLocale(props);
  return pageMetadata(lang, "/umkm", t.meta.umkmTitle, t.meta.umkmDescription);
}

export default async function UmkmPage(props: LangParams) {
  const { lang, t } = await pageLocale(props);
  return (
    <>
      <PageHeader id={`head-umkm-${lang}`} title={t.umkm.title} lead={t.umkm.lead} />
      <UmkmCheck />
    </>
  );
}
