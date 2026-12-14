// Renders the small markdown subset used in site articles: ## / ### headings, "-" lists,
// **bold**, *italic*, "> " quotes, "---" rules and bare https links. Builds React elements only (no HTML
// injection), so it is safe for text edited in the admin.
import { Fragment, type ReactNode } from "react";
import { Check } from "lucide-react";

const URL_RE = /(https?:\/\/[^\s)]+)/g;

const Inline = ({ text }: { text: string }) => {
  const out: ReactNode[] = [];
  text.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g).forEach((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      out.push(
        <strong key={i} className="font-semibold text-[#1E2643]">
          {part.slice(2, -2)}
        </strong>
      );
    } else if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      out.push(<em key={i}>{part.slice(1, -1)}</em>);
    } else {
      part.split(URL_RE).forEach((piece, j) =>
        /^https?:\/\//.test(piece)
          ? out.push(
              <a
                key={`${i}-${j}`}
                href={piece}
                target="_blank"
                rel="noopener noreferrer"
                className="break-all text-[#1E2643] underline underline-offset-4"
              >
                {piece}
              </a>
            )
          : out.push(<Fragment key={`${i}-${j}`}>{piece}</Fragment>)
      );
    }
  });
  return <>{out}</>;
};

type Props = {
  text: string;
  /** "lg" for the homepage about text. */
  size?: "base" | "lg" | "sm";
  /** "check": list items get a check mark (about text). */
  list?: "dot" | "check";
};

export const Markdown = ({ text, size = "base", list = "dot" }: Props) => {
  const blocks = text.replace(/\r\n?/g, "\n").trim().split(/\n\s*\n/);
  const sizeCls = size === "lg" ? "text-base sm:text-lg" : size === "sm" ? "text-sm" : "text-base";
  return (
    <div className={`flex flex-col gap-4 leading-relaxed text-[#1E2643]/80 ${sizeCls}`}>
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.length === 0) return null;
        const first = lines[0];
        if (/^---+$/.test(first)) return <hr key={i} className="my-4 border-[#1E2643]/10" />;
        const h2 = first.match(/^##\s+(.*)$/);
        if (h2 && !first.startsWith("###"))
          return (
            <h2 key={i} className="mt-8 text-xl font-semibold text-[#1E2643] sm:text-2xl">
              <Inline text={h2[1]} />
            </h2>
          );
        const h3 = first.match(/^###\s+(.*)$/);
        if (h3)
          return (
            <h3
              key={i}
              className={
                size === "lg"
                  ? "font-display mt-8 text-[1.5rem] leading-tight font-medium text-[#1E2643] sm:text-[1.75rem]"
                  : "mt-4 text-lg font-semibold text-[#1E2643]"
              }
            >
              <Inline text={h3[1]} />
            </h3>
          );
        if (lines.every((l) => /^>\s?/.test(l)))
          return (
            <blockquote key={i} className="border-l-4 border-[#1E2643] pl-5 font-medium text-[#1E2643]">
              <Inline text={lines.map((l) => l.replace(/^>\s?/, "")).join(" ")} />
            </blockquote>
          );
        if (lines.every((l) => /^[-•]\s+/.test(l)))
          return (
            <ul key={i} className="flex flex-col gap-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className={list === "check" ? "flex items-start gap-3 text-[#1E2643]" : "flex gap-2.5"}>
                  {list === "check" ? (
                    <Check className="mt-1 size-4 shrink-0" strokeWidth={2.5} aria-hidden />
                  ) : (
                    <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#1E2643]/50" />
                  )}
                  <span>
                    <Inline text={l.replace(/^[-•]\s+/, "")} />
                  </span>
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            {lines.map((l, j) => (
              <Fragment key={j}>
                {j > 0 && <br />}
                <Inline text={l} />
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
};
