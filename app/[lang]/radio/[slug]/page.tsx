import { notFound } from "next/navigation";
import { RadioPage } from "@/components/radio-page";
import { metadata as buildMetadata } from "@/lib/site";
import { guides } from "@/lib/guides";
import { isLocale } from "@/lib/languages";
export const dynamicParams = false;
export function generateStaticParams() {
  return guides.map(({ slug }) => ({ slug }));
}
async function destination({ params }: PageProps<"/[lang]/radio/[slug]">) {
  const { lang, slug } = await params;
  const guide = guides.find((g) => g.slug === slug);
  if (!isLocale(lang) || !guide) notFound();
  return { lang, guide };
}
export async function generateMetadata(props: PageProps<"/[lang]/radio/[slug]">) {
  const { lang, guide } = await destination(props);
  return buildMetadata(lang, guide);
}
export default async function Page(props: PageProps<"/[lang]/radio/[slug]">) {
  const { guide } = await destination(props);
  return <RadioPage initialCity={guide.id} />;
}
