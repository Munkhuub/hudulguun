import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Check, FileCheck, HeartHandshake, Plus, ShieldCheck } from "lucide-react";
import { MESSENGER_URL, formatPrice } from "@/lib/brand";
import type { HomePrice } from "@/lib/price";
import { Markdown } from "@/components/Markdown";
import { useSiteContent } from "@/components/SiteContentProvider";
import { paragraphs } from "@/lib/site-content";

// Clean, Stapelstein-like rhythm: white / light-grey sections, centred medium-weight headings.
export const container = "mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8";
export const sectionTitle =
  "font-display text-center text-[2rem] leading-tight font-medium tracking-[-0.01em] text-[#1E2643] sm:text-[2.75rem]";
const sectionLead = "mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg";

/* ── Editorial: alternating image / text ────────────────────── */

type StoryProps = {
  title: string;
  image: string;
  imageAlt: string;
  reverse?: boolean;
  children: React.ReactNode;
};

const StoryBlock = ({ title, image, imageAlt, reverse, children }: StoryProps) => (
  <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16 lg:gap-24">
    <div className={`relative aspect-square overflow-hidden rounded-2xl bg-[#F4F3F1] ${reverse ? "md:order-2" : ""}`}>
      <Image src={image} alt={imageAlt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
    </div>
    <div className="max-w-lg">
      <h2 className="font-display text-[1.75rem] leading-tight font-medium tracking-[-0.01em] sm:text-[2.25rem]">{title}</h2>
      <div className="mt-5 text-base leading-relaxed text-[#1E2643]/75 sm:text-lg">{children}</div>
    </div>
  </div>
);

const CheckList = ({ items }: { items: string[] }) => (
  <ul className="mt-6 flex flex-col gap-3">
    {items.map((t) => (
      <li key={t} className="flex items-start gap-3 text-[#1E2643]">
        <Check className="mt-1 size-4 shrink-0" strokeWidth={2.5} aria-hidden />
        <span>{t}</span>
      </li>
    ))}
  </ul>
);

export const Story = () => {
  const { story } = useSiteContent();
  return (
    <section className="bg-white">
      <div className={`${container} flex flex-col gap-20 py-20 sm:gap-28 sm:py-28`}>
        <StoryBlock title={story.title1} image="/images/mat-pastel.png" imageAlt="Бүдэг өнгийн мэдрэхүйн матт">
          {paragraphs(story.text1).map((p, i) => (
            <p key={i} className={i ? "mt-4" : undefined}>
              {p}
            </p>
          ))}
          {story.points1.length > 0 && <CheckList items={story.points1} />}
        </StoryBlock>

        <StoryBlock title={story.title2} image="/images/mat-bright.png" imageAlt="Тод өнгийн мэдрэхүйн матт" reverse>
          {paragraphs(story.text2).map((p, i) => (
            <p key={i} className={i ? "mt-4" : undefined}>
              {p}
            </p>
          ))}
          <a
            href="#products"
            className="mt-8 inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
          >
            {story.button2}
          </a>
        </StoryBlock>
      </div>
    </section>
  );
};

/* ── About us (founder's own text, edited in /admin/content) ── */

export const FounderStory = () => {
  const { about } = useSiteContent();
  return (
    <section id="story" className="scroll-mt-24 bg-white">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{about.title}</h2>
        <div className="mx-auto mt-12 max-w-3xl">
          <Markdown text={about.body} size="lg" list="check" />
          {about.sources.trim() && (
            <div className="mt-12 border-t border-[#1E2643]/10 pt-6">
              <h3 className="text-sm font-semibold text-[#1E2643]">{about.sourcesTitle}</h3>
              <div className="mt-3 text-[#1E2643]/65">
                <Markdown text={about.sources} size="sm" />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

/* ── How to use ─────────────────────────────────────────────── */

export const HowToUse = () => {
  const { howToUse } = useSiteContent();
  return (
    <section className="bg-[#F6F6F6]">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{howToUse.title}</h2>
        <ul className="mx-auto mt-12 grid max-w-5xl gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {howToUse.items.map((u) => (
            <li key={u} className="rounded-2xl bg-white px-6 py-5 text-base font-medium text-[#1E2643]">
              {u}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

/* ── Ways to play: numbered list ────────────────────────────── */

export const PlayWays = ({ prices }: { prices: HomePrice[] }) => {
  const { playWays } = useSiteContent();
  return (
    <section id="play" className="scroll-mt-24 bg-white">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{playWays.title}</h2>
        {playWays.lead && <p className={sectionLead}>{playWays.lead}</p>}

        <ol className="mx-auto mt-12 grid max-w-5xl gap-x-16 md:grid-cols-2">
          {playWays.items.map((w, i) => (
            <li key={i} className="flex gap-5 border-t border-[#1E2643]/10 py-6">
              <span className="font-display w-8 shrink-0 text-lg font-medium text-[#1E2643]/40">{i + 1}</span>
              <div>
                <h3 className="text-lg font-semibold text-[#1E2643]">{w.title}</h3>
                <p className="mt-1 text-[#1E2643]/65">{w.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-12 text-center">
          <a
            href="#products"
            className="inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
          >
            {playWays.button} · {formatPrice(prices.find((p) => p.key === "mat")?.price ?? 99000)}
          </a>
        </div>
      </div>
    </section>
  );
};

/* ── Safety / materials: certification-style row ────────────── */

// Standard · lab report · official dealer · choose with confidence (same order as the default points).
const SAFETY_ICONS = [ShieldCheck, FileCheck, BadgeCheck, HeartHandshake];

export const Safety = () => {
  const { safety } = useSiteContent();
  return (
    <section id="safety" className="scroll-mt-24 bg-[#F6F6F6]">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{safety.title}</h2>
        {safety.lead && <p className={sectionLead}>{safety.lead}</p>}
        <div className="mx-auto mt-10 flex max-w-3xl flex-col gap-4 text-base leading-relaxed text-[#1E2643]/80 sm:text-lg">
          {paragraphs(safety.intro).map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <ul className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {safety.points.map(({ title, text }, i) => {
            const Icon = SAFETY_ICONS[i % SAFETY_ICONS.length];
            return (
              <li key={i} className="flex flex-col items-center text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-white">
                  <Icon className="size-7 text-[#1E2643]" strokeWidth={1.5} aria-hidden />
                </span>
                <span className="mt-4 text-base font-semibold text-[#1E2643]">{title}</span>
                <span className="mt-1 text-sm text-[#1E2643]/65">{text}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-12 text-center">
          <Link
            href="/safety"
            className="inline-flex min-h-11 items-center rounded-full border border-[#1E2643] px-6 text-sm font-semibold text-[#1E2643] transition-colors hover:bg-[#1E2643] hover:text-white"
          >
            {safety.linkLabel}
          </Link>
        </div>
      </div>
    </section>
  );
};

/* ── FAQ ────────────────────────────────────────────────────── */

// Questions about one product are answered on its card (productCards in lib/site-content.ts).
export const Faq = () => {
  const { faq } = useSiteContent();
  return (
    <section id="faq" className="scroll-mt-24 bg-white">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{faq.title}</h2>
        <div className="mx-auto mt-12 max-w-3xl border-t border-[#1E2643]/10">
          {faq.items.filter((f) => f.q.trim()).map((f, i) => (
            <details key={i} className="group border-b border-[#1E2643]/10">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-base font-medium text-[#1E2643] sm:text-lg [&::-webkit-details-marker]:hidden">
                {f.q}
                <Plus className="size-5 shrink-0 transition-transform duration-200 group-open:rotate-45" aria-hidden />
              </summary>
              <p className="pb-6 text-base whitespace-pre-line text-[#1E2643]/70">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-10 text-center text-base text-[#1E2643]/70">
          {faq.more}{" "}
          <a href={MESSENGER_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-[#1E2643] underline underline-offset-4">
            {faq.moreLink}
          </a>
        </p>
      </div>
    </section>
  );
};
