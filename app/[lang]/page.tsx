import { notFound } from "next/navigation";
import { isLocale } from "@/lib/languages";
import { metadata as buildMetadata } from "@/lib/site";
import { RadioPage } from "@/components/radio-page";
export async function generateMetadata({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return buildMetadata(lang);
}
export default function Page() {
  return <RadioPage />;
}
