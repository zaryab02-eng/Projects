import { Search, ChevronDown } from "lucide-react";

interface FilterBarProps {
  categories: string[];
  category: string;
  onCategory: (value: string) => void;
  query: string;
  onQuery: (value: string) => void;
  placeholder?: string;
  count?: number;
}

/** Category dropdown + search box, side by side. Used on Gallery, Restorations and Products. */
export function FilterBar({
  categories,
  category,
  onCategory,
  query,
  onQuery,
  placeholder = "Search",
  count,
}: FilterBarProps) {
  const field =
    "w-full rounded-sm border border-white/10 bg-charcoal py-2.5 text-sm text-ivory placeholder:text-ash/70 focus:border-brass focus:outline-none";

  return (
    <div className="mb-6 flex items-center gap-3">
      {categories.length > 0 && (
        <div className="relative w-[44%] shrink-0 sm:w-60">
          <select
            value={category}
            onChange={(e) => onCategory(e.target.value)}
            aria-label="Category"
            className={`${field} appearance-none pl-3 pr-9`}
          >
            <option value="All" className="bg-charcoal">
              All categories
            </option>
            {categories.map((c) => (
              <option key={c} value={c} className="bg-charcoal">
                {c}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brass-light"
          />
        </div>
      )}

      <div className="relative flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ash"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`${field} pl-9 pr-3`}
        />
      </div>

      {typeof count === "number" && (
        <span className="hidden shrink-0 font-mono text-xs uppercase tracking-widest2 text-ash sm:block">
          {count} {count === 1 ? "item" : "items"}
        </span>
      )}
    </div>
  );
}
