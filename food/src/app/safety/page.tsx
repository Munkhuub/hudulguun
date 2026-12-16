import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../(customer)/_components/Header";
import { Footer } from "../(customer)/_components/Footer";
import { Markdown } from "@/components/Markdown";
import { getSiteContent } from "@/lib/get-site-content";
import { ogImageUrl } from "@/lib/og-image";
import { paragraphs } from "@/lib/site-content";

export const revalidate = 30;

export async function generateMetadata(): Promise<Metadata> {
  const { safety, seo } = await getSiteContent();
  const description = paragraphs(safety.intro)[0] ?? "";
  return {
    title: safety.articleTitle,
    description,
    alternates: { canonical: "/safety" },
    openGraph: {
      title: safety.articleTitle,
      description,
      url: "/safety",
      images: [{ url: ogImageUrl(seo.image), width: 1200, height: 630 }],
    },
  };
}

export default async function SafetyPage() {
  const { safety } = await getSiteContent();
  return (
    <div className="w-full bg-white">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-5 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-28">
        <Link href="/#safety" className="text-sm text-[#1E2643]/60 underline-offset-4 hover:underline">
          ← Нүүр хуудас
        </Link>
        <h1 className="mt-4 font-display text-3xl font-semibold text-[#1E2643] sm:text-4xl">{safety.articleTitle}</h1>
        <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed text-[#1E2643]/85">
          {paragraphs(safety.intro).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6">
          <Markdown text={safety.article} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
