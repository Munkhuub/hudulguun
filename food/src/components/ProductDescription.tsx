// Renders the small markdown subset used in product descriptions: # headings, **bold**,
// "-" / "•" lists. Builds React elements only, so text from the database can't inject HTML.

const Inline = ({ text }: { text: string }) => (
  <>
    {text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
      part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
        <strong key={i} className="font-semibold text-[#1E2643]">
          {part.slice(2, -2)}
        </strong>
      ) : (
        part
      )
    )}
  </>
);

export const ProductDescription = ({ text }: { text: string }) => (
  <div className="flex flex-col gap-2 text-sm leading-relaxed text-[#1E2643]/75">
    {text.split(/\r?\n/).map((raw, i) => {
      const line = raw.trim();
      if (!line) return null;

      const heading = line.match(/^#{1,6}\s+(.*)$/);
      if (heading) {
        return (
          <p key={i} className="mt-2 font-semibold text-[#1E2643]">
            <Inline text={heading[1]} />
          </p>
        );
      }

      const item = line.match(/^[-•]\s+(.*)$/);
      if (item) {
        return (
          <p key={i} className="flex gap-2">
            <span aria-hidden>•</span>
            <span>
              <Inline text={item[1]} />
            </span>
          </p>
        );
      }

      return (
        <p key={i}>
          <Inline text={line} />
        </p>
      );
    })}
  </div>
);
