// Renders the small markdown subset used in site articles: ## / ### headings, "-" lists,
// **bold**, *italic*, "---" rules and bare https links. Builds React elements only (no HTML
// injection), so it is safe for text edited in the admin.
import { Fragment, type ReactNode } from "react";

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

export const Markdown = ({ text }: { text: string }) => {
  const blocks = text.replace(/\r\n?/g, "\n").trim().split(/\n{2,}/);
  return (
    <div className="flex flex-col gap-4 text-base leading-relaxed text-[#1E2643]/80">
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
            <h3 key={i} className="mt-4 text-lg font-semibold text-[#1E2643]">
              <Inline text={h3[1]} />
            </h3>
          );
        if (lines.every((l) => /^[-•]\s+/.test(l)))
          return (
            <ul key={i} className="flex flex-col gap-2 pl-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2.5">
                  <span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-[#1E2643]/50" />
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
