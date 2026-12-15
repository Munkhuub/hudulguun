"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ChevronDown, Footprints } from "lucide-react";
import { container, sectionTitle } from "./HomeSections";
import { useSiteContent } from "@/components/SiteContentProvider";
import { IDEAS, type Age, type Idea } from "@/content/play-ideas";

// Play ideas for the sensory mat, stepping stones and balance path. Texts are edited in
// /admin/content; photos and age filters come from content/play-ideas.ts (same order).
// The first 8 show at once, the rest under "Бүгдийг харах".
// On phones each idea is a compact button (photo, name, age) that opens the full card in place.

const FILTERS: { key: Age | "all"; label: string }[] = [
  { key: "all", label: "Бүгд" },
  { key: "0-1", label: "0–1 нас" },
  { key: "1-3", label: "1–3 нас" },
  { key: "3+", label: "3+ нас" },
];

const FIRST = 8;

const IdeaCard = ({ idea }: { idea: Idea }) => {
  const [open, setOpen] = useState(false); // phones only; from sm up the card is always open
  const detailsId = useId();
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl bg-white">
      <h3 className="sm:hidden">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={detailsId}
          className="flex min-h-[76px] w-full items-center gap-3 p-2.5 pr-4 text-left"
        >
          <span
            aria-hidden
            className="relative flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#E9E8E5] text-[#1E2643]/60"
          >
            {idea.image ? (
              <Image src={idea.image.src} alt={idea.image.alt} fill sizes="112px" className="object-cover" />
            ) : (
              <Footprints className="size-6" strokeWidth={1.5} />
            )}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-base leading-snug font-semibold text-[#1E2643]">{idea.title}</span>
            <span className="mt-0.5 block text-sm text-[#1E2643]/70">{/нас/i.test(idea.age) ? idea.age : `${idea.age} нас`}</span>
          </span>
          <ChevronDown
            aria-hidden
            className={`size-5 shrink-0 text-[#1E2643]/60 transition-transform motion-reduce:transition-none ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h3>

      <div id={detailsId} className={`${open ? "flex" : "hidden"} flex-1 flex-col sm:flex`}>
        {idea.image ? (
          <div className="relative aspect-[4/5] bg-[#E9E8E5]">
            <Image src={idea.image.src} alt={idea.image.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
          </div>
        ) : null}
        <div className={`flex flex-1 flex-col p-5 ${idea.image ? "" : "max-sm:pt-2"}`}>
          <div className="hidden items-start justify-between gap-3 sm:flex">
            <h3 className="text-lg leading-snug font-semibold text-[#1E2643]">{idea.title}</h3>
            <span className="shrink-0 rounded-full bg-[#F6F6F6] px-3 py-1 text-xs font-semibold text-[#1E2643]">{idea.age}</span>
          </div>
          <p className="text-base leading-relaxed text-[#1E2643]/70 sm:mt-2 sm:text-sm sm:leading-relaxed">{idea.how}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {idea.skills.map((s) => (
              <span key={s} className="rounded-full border border-[#1E2643]/15 px-2.5 py-0.5 text-xs text-[#1E2643]/80">
                {s}
              </span>
            ))}
          </div>
          <a href="#products" className="mt-auto pt-4 text-sm font-medium text-[#1E2643] underline underline-offset-4">
            {idea.product}
          </a>
        </div>
      </div>
    </li>
  );
};

export const PlayIdeas = () => {
  const { playIdeas } = useSiteContent();
  const ideas: Idea[] = IDEAS.map((base, i) => {
    const t = playIdeas.ideas[i];
    if (!t) return base;
    return {
      ...base,
      title: t.title,
      how: t.how,
      age: t.age,
      skills: t.skills,
      product: t.product,
      image: base.image ? { src: base.image.src, alt: t.imageAlt || base.image.alt } : undefined,
    };
  });
  const [age, setAge] = useState<Age | "all">("all");
  const [showAll, setShowAll] = useState(false);

  const matching = ideas.filter((i) => age === "all" || i.ages.includes(age));
  const visible = showAll ? matching : matching.slice(0, FIRST);

  return (
    <section id="play-ideas" className="scroll-mt-24 bg-[#F6F6F6]">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>{playIdeas.title}</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg">
          {playIdeas.lead.replace("{тоо}", String(ideas.length))}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Насаар шүүх">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setAge(f.key)}
              aria-pressed={age === f.key}
              className={`h-10 rounded-full px-4 text-sm sm:px-5 font-medium transition ${
                age === f.key ? "bg-[#1E2643] text-white" : "bg-white text-[#1E2643] hover:bg-[#E9E8E5]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="mx-auto mt-8 grid max-w-6xl gap-2.5 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
          {visible.map((idea) => (
            <IdeaCard key={`${idea.title}-${idea.image?.src ?? ""}`} idea={idea} />
          ))}
        </ul>

        {matching.length > FIRST && !showAll ? (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
            >
              {playIdeas.showAll} ({matching.length})
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
};
