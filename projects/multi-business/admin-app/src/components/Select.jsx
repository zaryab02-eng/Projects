import { useCallback, useState } from "react";
import { Check } from "lucide-react";
import { ActionDock, buzz } from "./ui";

/** "Select many" state for a list. */
export function useSelect() {
  const [on, setOn] = useState(false);
  const [ids, setIds] = useState([]);
  const toggle = useCallback((id) => {
    buzz(8);
    setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  }, []);
  const toggleAll = useCallback((list) => {
    setIds((l) => (l.length === list.length ? [] : list.map((x) => x.id)));
  }, []);
  const start = () => {
    setOn(true);
    setIds([]);
  };
  const stop = () => {
    setOn(false);
    setIds([]);
  };
  return {
    on,
    ids,
    toggle,
    toggleAll,
    start,
    stop,
    has: (id) => ids.includes(id),
  };
}

/** Round tick shown on each item while selecting. */
export function Tick({ on }) {
  return (
    <span
      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${
        on
          ? "border-brand-dark bg-brand-dark text-white"
          : "border-ink/30 bg-white/90"
      }`}
    >
      {on && <Check className="h-4 w-4" strokeWidth={3} />}
    </span>
  );
}

/** Bar at the bottom while selecting. Put the action buttons inside it. */
export function SelectBar({ count, allOn, onAll, onCancel, children }) {
  return (
    <ActionDock>
      <div className="anim-fade px-3">
        <div className="mx-auto max-w-xl rounded-2xl border border-brand-dark/40 bg-white p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-sm font-bold text-brand-dark" aria-live="polite">
              {count} selected
            </p>
            <div className="flex gap-1">
              <button
                type="button"
                onClick={onAll}
                className="h-10 rounded-lg px-2 text-sm font-semibold text-brand-dark"
              >
                {allOn ? "Clear all" : "Select all"}
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="h-10 rounded-lg px-2 text-sm font-semibold text-ink/70"
              >
                Cancel
              </button>
            </div>
          </div>
          <div className="flex gap-2">{children}</div>
        </div>
      </div>
    </ActionDock>
  );
}
