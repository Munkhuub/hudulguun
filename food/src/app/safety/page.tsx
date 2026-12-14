import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "../(customer)/_components/Header";
import { Footer } from "../(customer)/_components/Footer";
import { Markdown } from "@/components/Markdown";
import { SAFETY_ARTICLE, SAFETY_INTRO, SAFETY_TITLE } from "@/content/safety-article";

export const metadata: Metadata = {
  title: SAFETY_TITLE,
  description: SAFETY_INTRO[0],
  alternates: { canonical: "/safety" },
  openGraph: { title: SAFETY_TITLE, description: SAFETY_INTRO[0], url: "/safety" },
};

export default function SafetyPage() {
  return (
    <div className="w-full bg-white">
      <Header />
      <main className="mx-auto w-full max-w-3xl px-5 pt-12 pb-20 sm:px-6 sm:pt-16 sm:pb-28">
        <Link href="/#safety" className="text-sm text-[#1E2643]/60 underline-offset-4 hover:underline">
          ← Нүүр хуудас
        </Link>
        <h1 className="mt-4 font-display text-3xl font-semibold text-[#1E2643] sm:text-4xl">{SAFETY_TITLE}</h1>
        <div className="mt-6 flex flex-col gap-4 text-lg leading-relaxed text-[#1E2643]/85">
          {SAFETY_INTRO.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="mt-6">
          <Markdown text={SAFETY_ARTICLE} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
