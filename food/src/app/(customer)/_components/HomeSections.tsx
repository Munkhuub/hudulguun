import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Check, ChevronDown, FileCheck, Footprints, HeartHandshake, HeartPulse, Home, Info, Plus, ShieldCheck } from "lucide-react";
import { MESSENGER_URL } from "@/lib/brand";
import { Markdown } from "@/components/Markdown";
import { useSiteContent } from "@/components/SiteContentProvider";
import { paragraphs, type SiteContent } from "@/lib/site-content";

// Clean, Stapelstein-like rhythm: white / light-grey sections, centred medium-weight headings.
export const container = "mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8";
export const sectionTitle =
  "font-display text-center text-[2rem] leading-tight font-medium tracking-[-0.01em] text-[#1E2643] sm:text-[2.75rem]";
const sectionLead = "mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg";

// "1–4", "180-аас": keep the parts on one line (word joiner around the dash; editable text, so done at render).
const noBreakAtDash = (text: string) => text.replace(/(\S)([–-])(?=\S)/g, "$1\u2060$2\u2060");

// The lists draw their own check mark; drop one typed into the text.
const withoutTick = (text: string) => text.replace(/^[\s✓✔☑✅\uFE0F]+/u, "");

// "…хүүхэд:" introduces the lines below it, so it is shown as a small heading without a check mark.
const isListHeading = (text: string) => /[:：]\s*$/.test(text);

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
    {items.map((t) =>
      isListHeading(t) ? (
        <li key={t} className="font-semibold text-[#1E2643] not-first:mt-2">
          {withoutTick(t)}
        </li>
      ) : (
        <li key={t} className="flex items-start gap-3 text-[#1E2643]">
          <Check className="mt-1 size-4 shrink-0" strokeWidth={2.5} aria-hidden />
          <span>{withoutTick(t)}</span>
        </li>
      )
    )}
  </ul>
);

export const Story = () => {
  const { story } = useSiteContent();
  return (
    <section className="bg-white">
      <div className={`${container} flex flex-col gap-20 py-20 sm:gap-28 sm:py-28`}>
        <StoryBlock title={story.title1} image={story.image1} imageAlt={story.imageAlt1}>
          {paragraphs(story.text1).map((p, i) => (
            <p key={i} className={i ? "mt-4" : undefined}>
              {p}
            </p>
          ))}
          {story.points1.length > 0 && <CheckList items={story.points1} />}
        </StoryBlock>

        <StoryBlock title={story.title2} image={story.image2} imageAlt={story.imageAlt2} reverse>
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

/** Sources stay out of the way until the button is tapped. */
const Sources = ({ title, text }: { title: string; text: string }) => (
  <details className="group mx-auto mt-8 max-w-3xl">
    <summary className="mx-auto flex h-11 w-fit cursor-pointer list-none items-center gap-2 rounded-full border border-[#1E2643]/20 px-5 text-sm font-medium text-[#1E2643] transition hover:bg-[#F6F6F6] [&::-webkit-details-marker]:hidden">
      {title}
      <ChevronDown aria-hidden className="size-4 transition-transform group-open:rotate-180 motion-reduce:transition-none" />
    </summary>
    <div className="mt-5 rounded-2xl bg-[#F6F6F6] p-5 sm:p-7">
      <Markdown text={text} size="sm" />
    </div>
  </details>
);

/* ── About us (founder's own text, edited in /admin/content) ── */

export const FounderStory = () => {
  const { about } = useSiteContent();
  return (
    <section id="story" className="scroll-mt-24 bg-white">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{about.title}</h2>
        <div className="mx-auto mt-12 max-w-3xl">
          <Markdown text={about.body} size="lg" list="check" />
          {about.sources.trim() && <Sources title={about.sourcesTitle.trim() || "Эх сурвалж"} text={about.sources} />}
        </div>
      </div>
    </section>
  );
};

const DEVELOPMENT_ICONS = [Footprints, HeartPulse, Home];

type DevelopmentBlock = SiteContent["development"]["blocks"][number];

/** On phones a compact button (icon, question) that opens the answer in place; from sm up always open. */
const DevelopmentCard = ({ block, Icon }: { block: DevelopmentBlock; Icon: typeof Footprints }) => {
  const [open, setOpen] = useState(false);
  const answerId = useId();
  return (
    <li className="flex flex-col rounded-2xl bg-[#F6F6F6] sm:p-7">
      <h3 className="sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={answerId}
          className="flex min-h-[76px] w-full items-center gap-3 p-4 text-left"
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white text-[#1E2643]" aria-hidden>
            <Icon className="size-5" />
          </span>
          <span className="min-w-0 flex-1 text-base leading-snug font-semibold text-[#1E2643]">{block.title}</span>
          <ChevronDown
            aria-hidden
            className={`size-5 shrink-0 text-[#1E2643]/60 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      <div id={answerId} className={`${open ? "block" : "hidden"} px-5 pb-6 sm:block sm:p-0`}>
        <span className="hidden size-11 items-center justify-center rounded-full bg-white text-[#1E2643] sm:flex" aria-hidden>
          <Icon className="size-5" />
        </span>
        <h3 className="mt-4 hidden text-xl leading-snug font-semibold text-[#1E2643] sm:block">{block.title}</h3>
        {block.text && <p className="text-[#1E2643]/70 sm:mt-2">{block.text}</p>}
        {block.points.length > 0 && (
          <ul className="mt-4 flex flex-col gap-2.5">
            {block.points.map((p) =>
              isListHeading(p) ? (
                <li key={p} className="font-semibold text-[#1E2643] not-first:mt-2">
                  {withoutTick(p)}
                </li>
              ) : (
                <li key={p} className="flex gap-2.5 text-[#1E2643]">
                  <Check className="mt-1 size-4 shrink-0 text-[#1FBF73]" aria-hidden />
                  <span>{withoutTick(p)}</span>
                </li>
              )
            )}
          </ul>
        )}
      </div>
    </li>
  );
};

/** A line saying only "Эх сурвалж" splits the note: text above it shows, the sources below it go behind a button. */
const splitSources = (note: string) => {
  const lines = note.split(/\r?\n/);
  const at = lines.findIndex((l) => /^\s*эх сурвалж(ууд)?\s*:?\s*$/i.test(l));
  if (at === -1) return { text: note.trim(), sources: [] };
  return {
    text: lines.slice(0, at).join("\n").trim(),
    sources: lines.slice(at + 1).map((l) => l.replace(/^\s*[-•]\s+/, "").trim()).filter(Boolean),
  };
};

/** What motor development is, why it matters, why make room for it at home. */
export const Development = () => {
  const { development } = useSiteContent();
  const note = splitSources(development.note);
  return (
    <section id="development" className="scroll-mt-24 bg-white">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{development.title}</h2>
        {development.lead && <p className={sectionLead}>{development.lead}</p>}

        <ol className="mx-auto mt-8 grid max-w-6xl gap-2.5 sm:mt-12 sm:gap-4 lg:grid-cols-3 lg:gap-5">
          {development.blocks.map((block, i) => (
            <DevelopmentCard key={i} block={block} Icon={DEVELOPMENT_ICONS[i % DEVELOPMENT_ICONS.length]} />
          ))}
        </ol>

        {note.text && (
          <p className="mx-auto mt-8 flex max-w-3xl items-start justify-center gap-2 text-center text-sm text-[#1E2643]/60">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{noBreakAtDash(note.text)}</span>
          </p>
        )}
        {note.sources.length > 0 && <Sources title="Эх сурвалж" text={note.sources.map((s) => `- ${s}`).join("\n")} />}

        {development.button && (
          <div className="mt-10 text-center">
            <a
              href="#products"
              className="inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
            >
              {development.button}
            </a>
          </div>
        )}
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
