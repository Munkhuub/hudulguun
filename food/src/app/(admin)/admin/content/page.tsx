"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Plus, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { BannerImageInput } from "../banners/_components/BannerImageInput";
import { DEFAULT_CONTENT, SECTIONS, mergeFields, type Field, type SectionDef } from "@/lib/site-content";

type Obj = Record<string, unknown>;

const blankItem = (fields: Field[]): Obj =>
  Object.fromEntries(fields.map((f) => [f.key, f.type === "lines" || f.type === "items" ? [] : ""]));

const asText = (v: unknown) => (typeof v === "string" ? v : "");
const asList = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const asItems = (v: unknown) => (Array.isArray(v) ? (v as Obj[]) : []);

/** Textarea sized to its text so long articles are easy to read. */
const AutoTextarea = ({ value, onChange, rows, ...rest }: React.ComponentProps<typeof Textarea> & { value: string }) => (
  <Textarea
    {...rest}
    value={value}
    onChange={onChange}
    rows={Math.min(30, Math.max(rows ?? 3, value.split("\n").length + 1))}
    className="text-sm leading-relaxed"
  />
);

type EditorProps = {
  value: unknown;
  onChange: (v: unknown) => void;
  /** Built-in value (photos can go back to it one by one). */
  def: unknown;
  onUploadingChange: (uploading: boolean) => void;
};

const FieldEditor = ({ field, value, onChange, def, onUploadingChange, idPrefix }: EditorProps & { field: Field; idPrefix: string }) => {
  const id = `${idPrefix}-${field.key}`;
  const label = (
    <label htmlFor={id} className="text-sm font-medium text-[#18181B]">
      {field.label}
    </label>
  );
  const help = field.help ? <p className="text-xs text-[#71717A]">{field.help}</p> : null;

  if (field.type === "text") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        <Input id={id} value={asText(value)} onChange={(e) => onChange(e.target.value)} />
        {help}
      </div>
    );
  }
  if (field.type === "textarea" || field.type === "markdown") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        <AutoTextarea id={id} value={asText(value)} rows={field.type === "markdown" ? 10 : 3} onChange={(e) => onChange(e.target.value)} />
        {help}
      </div>
    );
  }
  if (field.type === "lines") {
    return (
      <div className="flex flex-col gap-1.5">
        {label}
        <AutoTextarea id={id} value={asList(value).join("\n")} rows={3} onChange={(e) => onChange(e.target.value.split("\n"))} />
        {help}
      </div>
    );
  }

  if (field.type === "image") {
    return (
      <BannerImageInput
        label={field.label}
        hint={field.help}
        value={asText(value)}
        defaultValue={asText(def)}
        onChange={onChange}
        onUploadingChange={onUploadingChange}
        aspect={field.preview}
        contain={field.contain}
      />
    );
  }

  // items
  if (field.type !== "items") return null;
  return <ItemsEditor field={field} value={value} onChange={onChange} def={def} onUploadingChange={onUploadingChange} id={id} help={help} />;
};

const ItemsEditor = ({
  field: list,
  value,
  onChange,
  def,
  onUploadingChange,
  id,
  help,
}: EditorProps & {
  field: Extract<Field, { type: "items" }>;
  id: string;
  help: React.ReactNode;
}) => {
  // A newly added item opens so it can be filled in right away.
  const added = useRef<number | null>(null);
  const items = asItems(value);
  const setItem = (i: number, next: Obj) => onChange(items.map((it, j) => (j === i ? next : it)));
  const move = (i: number, d: number) => {
    const next = [...items];
    const [it] = next.splice(i, 1);
    next.splice(i + d, 0, it);
    onChange(next);
  };
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="mb-2 text-sm font-medium text-[#18181B]">{list.label}</legend>
      {help}
      {items.map((item, i) => (
        <details
          key={i}
          className="group rounded-lg border border-[#E4E4E7] bg-[#FAFAFA]"
          open={items.length <= 3 || added.current === i ? true : undefined}
        >
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
            <span className="min-w-0 truncate">
              {i + 1}. {asText(item[list.itemTitle ?? ""]) || <span className="text-[#A1A1AA]">(хоосон)</span>}
            </span>
            {!list.fixed && (
              <span className="flex shrink-0 gap-1" onClick={(e) => e.preventDefault()}>
                <Button type="button" size="icon" variant="ghost" aria-label="Дээш" disabled={i === 0} onClick={() => move(i, -1)}>
                  <ArrowUp className="size-4" />
                </Button>
                <Button type="button" size="icon" variant="ghost" aria-label="Доош" disabled={i === items.length - 1} onClick={() => move(i, 1)}>
                  <ArrowDown className="size-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  aria-label="Устгах"
                  className="text-red-600"
                  onClick={() => window.confirm("Энэ мөрийг устгах уу?") && onChange(items.filter((_, j) => j !== i))}
                >
                  <Trash2 className="size-4" />
                </Button>
              </span>
            )}
          </summary>
          <div className="flex flex-col gap-4 border-t border-[#E4E4E7] bg-white p-4">
            {list.fields.map((f) => (
              <FieldEditor
                key={f.key}
                field={f}
                idPrefix={`${id}-${i}`}
                value={item[f.key]}
                def={list.fixed ? asItems(def)[i]?.[f.key] : undefined}
                onUploadingChange={onUploadingChange}
                onChange={(v) => setItem(i, { ...item, [f.key]: v })}
              />
            ))}
          </div>
        </details>
      ))}
      {!list.fixed && (
        <Button type="button" variant="outline" className="self-start" onClick={() => {
            added.current = items.length;
            onChange([...items, blankItem(list.fields)]);
          }}>
          <Plus className="size-4" /> Нэмэх
        </Button>
      )}
    </fieldset>
  );
};

// Lines fields are edited as raw text; tidy them before saving.
const clean = (fields: Field[], data: Obj): Obj => {
  const out: Obj = { ...data };
  for (const f of fields) {
    if (f.type === "lines") out[f.key] = asList(data[f.key]).map((s) => s.trim()).filter(Boolean);
    if (f.type === "items") out[f.key] = asItems(data[f.key]).map((it) => clean(f.fields, it));
  }
  return out;
};

const PREVIEW: Partial<Record<SectionDef["id"], string>> = { safety: "/safety" };

export default function ContentPage() {
  const [overrides, setOverrides] = useState<Obj>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [active, setActive] = useState<SectionDef["id"]>(SECTIONS[0].id);
  const [draft, setDraft] = useState<Obj | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0); // photos being uploaded right now
  const uploading = uploads > 0;
  const trackUpload = useCallback((started: boolean) => setUploads((n) => n + (started ? 1 : -1)), []);

  const section = SECTIONS.find((s) => s.id === active) ?? SECTIONS[0];
  const merged = useMemo(
    () => mergeFields(section.fields, DEFAULT_CONTENT[section.id] as unknown as Obj, overrides[section.id]),
    [section, overrides]
  );
  const value = draft ?? merged;
  const dirty = draft !== null && JSON.stringify(clean(section.fields, draft)) !== JSON.stringify(clean(section.fields, merged));

  const load = useCallback(async () => {
    try {
      setLoadError(false);
      const { data } = await api.get("/content");
      setOverrides(data?.content && typeof data.content === "object" ? data.content : {});
    } catch {
      setLoadError(true);
      toast.error("Агуулга ачааллаж чадсангүй");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const choose = (id: SectionDef["id"]) => {
    if (id === active) return;
    if (uploading) {
      toast.info("Зураг хуулж байна. Түр хүлээнэ үү.");
      return;
    }
    if (dirty && !window.confirm("Хадгалаагүй өөрчлөлт байна. Орхих уу?")) return;
    setDraft(null);
    setActive(id);
  };

  const save = async () => {
    if (!draft || saving || uploading) return;
    setSaving(true);
    try {
      const data = clean(section.fields, draft);
      await api.put(`/content/${section.id}`, { data });
      setOverrides((o) => ({ ...o, [section.id]: data }));
      setDraft(null);
      toast.success("Хадгаллаа. Сайт дээр 1 минутын дотор шинэчлэгдэнэ.");
    } catch {
      toast.error("Хадгалж чадсангүй. Дахин оролдоно уу.");
    } finally {
      setSaving(false);
    }
  };

  const reset = async () => {
    if (!window.confirm(`«${section.title}» хэсгийн текст, зургийг анхны байдалд нь буцаах уу?`)) return;
    setSaving(true);
    try {
      await api.delete(`/content/${section.id}`);
      setOverrides((o) => {
        const next = { ...o };
        delete next[section.id];
        return next;
      });
      setDraft(null);
      toast.success("Анхны байдалд нь буцаалаа.");
    } catch {
      toast.error("Буцааж чадсангүй.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full flex-col gap-6 bg-[#E4E4E7] px-4 pt-16 pb-12 lg:px-10 lg:pt-6">
      <div className="rounded-lg bg-white p-4 sm:p-6">
        <h1 className="text-xl font-bold">Сайтын текст, зураг</h1>
        <p className="mt-1 max-w-2xl text-sm text-[#71717A]">
          Хэсгээ сонгоод текст, зургаа солиод «Хадгалах» дарна. Өөрчлөлт сайт дээр 1 минутын дотор гарна. «Анхны байдал» товч нь
          тухайн хэсгийг анхны байдалд нь буцаана.
        </p>

        {loading ? (
          <div className="mt-6 h-64 animate-pulse rounded-lg bg-[#F4F4F5]" aria-busy="true" />
        ) : loadError ? (
          <div className="py-12 text-center text-sm text-[#71717A]">
            <p className="mb-3">Ачааллаж чадсангүй.</p>
            <Button variant="outline" onClick={() => { setLoading(true); load(); }}>
              Дахин оролдох
            </Button>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-[240px_1fr]">
            <nav aria-label="Хэсгүүд" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {SECTIONS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => choose(s.id)}
                  aria-current={s.id === active ? "page" : undefined}
                  className={`flex shrink-0 items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm ${
                    s.id === active ? "bg-[#18181B] text-white" : "bg-[#F4F4F5] text-[#3F3F46] hover:bg-[#E4E4E7]"
                  }`}
                >
                  {s.title}
                  {overrides[s.id] !== undefined && (
                    <span className={`size-2 shrink-0 rounded-full ${s.id === active ? "bg-white" : "bg-[#2563EB]"}`} title="Засварласан" />
                  )}
                </button>
              ))}
            </nav>

            <form
              className="flex min-w-0 flex-col gap-5"
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-semibold">{section.title}</h2>
                  {section.help && <p className="mt-1 max-w-xl text-sm text-[#71717A]">{section.help}</p>}
                </div>
                <a
                  href={PREVIEW[section.id] ?? "/"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-sm text-[#2563EB] hover:underline"
                >
                  Сайт дээр харах <ExternalLink className="size-3.5" />
                </a>
              </div>

              {section.fields.map((f) => (
                <FieldEditor
                  key={`${section.id}-${f.key}`}
                  field={f}
                  idPrefix={section.id}
                  value={value[f.key]}
                  def={(DEFAULT_CONTENT[section.id] as unknown as Obj)[f.key]}
                  onUploadingChange={trackUpload}
                  onChange={(v) => setDraft({ ...value, [f.key]: v })}
                />
              ))}

              <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-2 border-t border-[#E4E4E7] bg-white px-4 py-3 sm:-mx-6 sm:px-6">
                <Button type="submit" disabled={!dirty || saving || uploading}>
                  {saving ? "Хадгалж байна…" : uploading ? "Зураг хуулж байна…" : "Хадгалах"}
                </Button>
                <Button type="button" variant="outline" disabled={!dirty || saving || uploading} onClick={() => setDraft(null)}>
                  Болих
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={saving || uploading || overrides[section.id] === undefined}
                  onClick={reset}
                  className="ml-auto"
                >
                  <RotateCcw className="size-4" /> Анхны байдал
                </Button>
                {dirty && <span className="w-full text-xs text-[#B45309]">Хадгалаагүй өөрчлөлт байна.</span>}
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
