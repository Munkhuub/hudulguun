"use client";

import Image from "next/image";
import { useState } from "react";
import { container, sectionTitle } from "./HomeSections";

// Play ideas for the sensory mat, stepping stones and balance path. Written in our own words;
// the first 8 show at once, the rest under "Бүгдийг харах".

type Age = "0-1" | "1-3" | "3+";

type Idea = {
  title: string;
  how: string;
  age: string;
  ages: Age[];
  skills: string[];
  product: string;
  image?: { src: string; alt: string };
};

const IDEAS: Idea[] = [
  {
    title: "Хөл нүцгэн алхах",
    how: "Маттуудыг дараалуулан тавиад хөл нүцгэн алхана.",
    age: "1+",
    ages: ["1-3", "3+"],
    skills: ["Мэдрэхүй", "Хөлийн нум"],
    product: "Мэдрэхүйн матт",
    image: { src: "/images/play/barefoot-path.jpg", alt: "Хүүхэд мэдрэхүйн матт дээр хөл нүцгэн алхаж байна" },
  },
  {
    title: "Шалан дээр гишгэхгүй алхах",
    how: "Зөвхөн матт, чулуун дээр гишгэнэ. Шалан дээр хөл тавьж болохгүй.",
    age: "3+",
    ages: ["3+"],
    skills: ["Тэнцвэр", "Төлөвлөлт"],
    product: "Тэнцвэрийн чулуу, матт",
    image: { src: "/images/play/floor-is-lava.jpg", alt: "Хүүхэд шалан дээр гишгэлгүй тэнцвэрийн чулуун дээр хөл нүцгэн зогсож байна" },
  },
  {
    title: "Даалгавар биелүүлэх",
    how: "Чулуу бүр дээр нэг даалгавар хийнэ: 3 удаа суух, нэг хөл дээр 10 секунд зогсох, мэлхий шиг үсрэх.",
    age: "3+",
    ages: ["3+"],
    skills: ["Хүч", "Тэнцвэр"],
    product: "Матт, чулуу",
    image: { src: "/images/play/task-islands.jpg", alt: "Хоёр хүүхэд өнгө өнгийн тэнцвэрийн чулуун дээр гишгэж байна" },
  },
  {
    title: "Тоглоом зөөх",
    how: "Жижиг тоглоом, оймс, цаасан бөмбөгийг гараар эсвэл хөлийн хуруугаар зөөж сагсанд хийнэ.",
    age: "2+",
    ages: ["1-3", "3+"],
    skills: ["Нарийн хөдөлгөөн", "Мэдрэхүй"],
    product: "Мэдрэхүйн матт",
    image: { src: "/images/play/ant-trail.jpg", alt: "Хүүхэд мэдрэхүйн матт дээгүүр тоглоомон машин явуулж байна" },
  },
  {
    title: "Хөлөөрөө мэдрэх",
    how: "Хүүхэд суугаад эсвэл таны гараас барьж зогсоод өөр өөр гадаргуу дээр хөлөө тавина. «Зөөлөн», «барзгар» гэж нэрлэж өгөөрэй.",
    age: "1–2",
    ages: ["0-1", "1-3"],
    skills: ["Мэдрэхүй", "Зогсолт"],
    product: "Мэдрэхүйн матт",
    image: { src: "/images/play/first-steps.jpg", alt: "Хүүхэд мэдрэхүйн матт дээр хөл нүцгэн сууж тоглож байна" },
  },
  {
    title: "Амьтны хөдөлгөөн дуурайж тоглох",
    how: "Мэлхий шиг үсрэх, заан шиг хүнд алхах, бар шиг мөлхөх.",
    age: "2+",
    ages: ["1-3", "3+"],
    skills: ["Хөдөлгөөн", "Төсөөлөл"],
    product: "Матт, тэнцвэрийн зам",
    image: { src: "/images/play/animal-walk.jpg", alt: "Хүүхэд мэдрэхүйн матт дээгүүр дөрвөн хөллөн мөлхөж байна" },
  },
  {
    title: "Гүүрээр алхах",
    how: "Хоёр чулууг модон замаар холбож дээгүүр нь алхана.",
    age: "3+",
    ages: ["3+"],
    skills: ["Тэнцвэр", "Зориг"],
    product: "Тэнцвэрийн зам + чулуу",
    image: { src: "/images/play/balance-bridge.jpg", alt: "Хүүхэд чулуугаар холбосон модон тэнцвэрийн замаар алхаж байна" },
  },
  {
    title: "Саадтай зам",
    how: "Чулуу, гүүр, маттыг хослуулж дээгүүр нь үсрэх, доогуур нь мөлхөх, тойрох зам хийнэ.",
    age: "3+",
    ages: ["3+"],
    skills: ["Авхаалж", "Өөртөө итгэх"],
    product: "Бүх хэрэгсэл",
    image: { src: "/images/play/obstacle-course.jpg", alt: "Гэрийн өрөөнд тэнцвэрийн зам, чулуу, мэдрэхүйн маттаар хийсэн саадтай зам" },
  },
  {
    title: "Ус юүлэх",
    how: "Чулууг эргүүлж сав болгоод ус хийж, нэгээс нөгөөд юүлнэ. Усны дэргэд хүүхдээ ганцааранг нь бүү орхиорой.",
    age: "2+",
    ages: ["1-3", "3+"],
    skills: ["Гарын булчин", "Зохицуулалт"],
    product: "Тэнцвэрийн чулуу",
    image: { src: "/images/play/water-play.jpg", alt: "Хүүхдийн гар улаан чулуугаар ус юүлж байна" },
  },
  {
    title: "Ангилж тоглох",
    how: "Чулууг эргүүлж сав болгоод боргоцой, хайрга, элсийг ангилж хийнэ. Жижиг зүйл амандаа хийхээс сэргийлж хажууд нь байгаарай.",
    age: "3+",
    ages: ["3+"],
    skills: ["Нарийн хөдөлгөөн", "Ангилах"],
    product: "Тэнцвэрийн чулуу",
    image: { src: "/images/play/nature-sort.jpg", alt: "Хүүхэд боргоцой, хайрга, элсийг өнгө өнгийн чулуун саванд ангилж байна" },
  },
  {
    title: "Савлуур хийх",
    how: "Эргүүлсэн чулуун дээр модон зам тавиад хоёр талд нь тоглоом суулгаж, аль нь хүнд болохыг харна.",
    age: "3+",
    ages: ["3+"],
    skills: ["Тэнцвэр", "Сэтгэлгээ"],
    product: "Тэнцвэрийн зам + чулуу",
    image: { src: "/images/play/seesaw.jpg", alt: "Чулуу, модон замаар хийсэн савлуур дээр хоёр зөөлөн тоглоом сууж байна" },
  },
  {
    title: "Янз бүрээр алхах",
    how: "Нэг замаар хөлийн үзүүрээр, өсгийгөөр, хажуугаар, оцон шувуу шиг алхана.",
    age: "2+",
    ages: ["1-3", "3+"],
    skills: ["Тэнцвэр", "Хөлийн булчин"],
    product: "Матт, тэнцвэрийн зам",
    image: { src: "/images/play/walk-styles.jpg", alt: "Хүүхэд чулуугаар холбосон модон замаар гараа дэлгэн алхаж байна" },
  },
  {
    title: "Таг цуглуулах",
    how: "Зарим матт дээр лонхны таг тавина. Хүүхэд өөр өөр алхаагаар очиж түүгээд сагсанд хийнэ.",
    age: "3+",
    ages: ["3+"],
    skills: ["Алхаа", "Тэнцвэр"],
    product: "Матт, чулуу",
  },
  {
    title: "Нэг хөл дээр зогсох",
    how: "Нэг матт дээр гараа далавч болгон нэг хөл дээр зогсож, удаан эргэнэ. Багачууд таны гараас барина.",
    age: "3+",
    ages: ["3+"],
    skills: ["Тэнцвэр", "Гол булчин"],
    product: "Матт, чулуу",
  },
  {
    title: "Унтахын өмнө алхах",
    how: "Үлгэр сонсонгоо матт дээгүүр аажуухан алхаж, дараа нь хөлөө зөөлөн иллэнэ.",
    age: "2+",
    ages: ["1-3", "3+"],
    skills: ["Тайвшрал", "Мэдрэхүй"],
    product: "Мэдрэхүйн матт",
  },
  {
    title: "Мөлхөж, авирах",
    how: "Матт дээгүүр мөлхөж, намхан чулуун дээр авирна.",
    age: "6–18 сар",
    ages: ["0-1", "1-3"],
    skills: ["Мөр, нуруу", "Зохицуулалт"],
    product: "Матт, чулуу",
  },
  {
    title: "Шүдээ угаахдаа хөдлөх",
    how: "Шүдээ угаахдаа матт дээр зогсож, хөлийн үзүүр дээр өндийж, байрандаа алхана.",
    age: "3+",
    ages: ["3+"],
    skills: ["Хөлийн булчин", "Биеийн байдал"],
    product: "Мэдрэхүйн матт",
  },
  {
    title: "Гэдсэн дээр хэвтэх",
    how: "Нярай хүүхдийг матт дээр гэдсээр нь хэвтүүлж, гараараа гадаргууг мэдрүүлнэ.",
    age: "0–6 сар",
    ages: ["0-1"],
    skills: ["Хүзүү, нуруу", "Гарын мэдрэхүй"],
    product: "Мэдрэхүйн матт",
  },
];

const FILTERS: { key: Age | "all"; label: string }[] = [
  { key: "all", label: "Бүгд" },
  { key: "0-1", label: "0–1 нас" },
  { key: "1-3", label: "1–3 нас" },
  { key: "3+", label: "3+ нас" },
];

const FIRST = 8;

const IdeaCard = ({ idea }: { idea: Idea }) => (
  <li className="flex flex-col overflow-hidden rounded-2xl bg-white">
    {idea.image ? (
      <div className="relative aspect-[4/5] bg-[#E9E8E5]">
        <Image src={idea.image.src} alt={idea.image.alt} fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
    ) : null}
    <div className="flex flex-1 flex-col p-5">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-lg leading-snug font-semibold text-[#1E2643]">{idea.title}</h3>
        <span className="shrink-0 rounded-full bg-[#F6F6F6] px-3 py-1 text-xs font-semibold text-[#1E2643]">{idea.age}</span>
      </div>
      <p className="mt-2 text-sm leading-relaxed text-[#1E2643]/70">{idea.how}</p>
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
  </li>
);

export const PlayIdeas = () => {
  const [age, setAge] = useState<Age | "all">("all");
  const [showAll, setShowAll] = useState(false);

  const matching = IDEAS.filter((i) => age === "all" || i.ages.includes(age));
  const visible = showAll ? matching : matching.slice(0, FIRST);

  return (
    <section id="play-ideas" className="scroll-mt-24 bg-[#F6F6F6]">
      <div className={`${container} py-20 sm:py-28`}>
        <h2 className={sectionTitle}>Гэртээ ингэж тоглодог</h2>
        <p className="mx-auto mt-4 max-w-2xl text-center text-base text-[#1E2643]/70 sm:text-lg">
          {IDEAS.length} тоглох арга. Хүүхдийнхээ насыг сонгоод тохирохыг нь олоорой.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2" role="group" aria-label="Насаар шүүх">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              onClick={() => setAge(f.key)}
              aria-pressed={age === f.key}
              className={`h-10 rounded-full px-5 text-sm font-medium transition ${
                age === f.key ? "bg-[#1E2643] text-white" : "bg-white text-[#1E2643] hover:bg-[#E9E8E5]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <ul className="mx-auto mt-10 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((idea) => (
            <IdeaCard key={idea.title} idea={idea} />
          ))}
        </ul>

        {matching.length > FIRST && !showAll ? (
          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="inline-flex h-12 items-center rounded-full bg-[#1E2643] px-7 text-base font-medium text-white transition hover:bg-[#141A30]"
            >
              Бүгдийг харах ({matching.length})
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
};
