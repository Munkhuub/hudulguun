import { Star } from "lucide-react";

/** Read-only row of 5 stars; `value` may be fractional (average). */
export const Stars = ({ value, className = "size-4" }: { value: number; className?: string }) => (
  <span className="inline-flex items-center gap-0.5" role="img" aria-label={`5-аас ${value} од`}>
    {[1, 2, 3, 4, 5].map((i) => {
      const fill = Math.max(0, Math.min(1, value - (i - 1)));
      return (
        <span key={i} className="relative inline-block">
          <Star className={`${className} text-[#F5B301]/35`} strokeWidth={1.5} aria-hidden />
          {fill > 0 && (
            <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className={`${className} fill-[#F5B301] text-[#F5B301]`} strokeWidth={1.5} aria-hidden />
            </span>
          )}
        </span>
      );
    })}
  </span>
);
