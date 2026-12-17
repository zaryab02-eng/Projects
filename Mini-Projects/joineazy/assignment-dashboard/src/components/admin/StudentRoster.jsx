import { useState } from "react";
import { students } from "../../data/seedData";
import StatusBadge from "../common/StatusBadge";

const timeFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});
export default function StudentRoster({ assignment }) {
  const [filter, setFilter] = useState("All");
  const roster = students.filter((s) => assignment.studentIds.includes(s.id));
  const groups = {
    All: roster,
    Submitted: roster.filter((s) => assignment.submissions[s.id]),
    Pending: roster.filter((s) => !assignment.submissions[s.id]),
  };
  return (
    <section
      aria-label={"Students for " + assignment.title}
      className="mt-5 -mx-2 sm:mx-0 rounded-2xl bg-mist p-3 sm:p-5"
    >
      <div
        role="group"
        aria-label="Filter students"
        className="flex flex-wrap gap-1 sm:gap-2"
      >
        {Object.entries(groups).map(([name, group]) => (
          <button
            key={name}
            aria-pressed={filter === name}
            onClick={() => setFilter(name)}
            className="min-h-10 rounded-lg px-1.5 sm:px-4 font-semibold text-xs sm:text-sm text-slate-600 hover:bg-white aria-pressed:bg-pine aria-pressed:text-white"
          >
            {name} {group.length}
          </button>
        ))}
      </div>
      <ul className="mt-3 divide-y divide-slate-200" aria-live="polite">
        {groups[filter].map((s) => {
          const submission = assignment.submissions[s.id];
          const date = new Date(submission?.submittedAt);
          return (
            <li
              key={s.id}
              className="flex items-center gap-2 py-3 flex-wrap text-sm"
            >
              <span
                aria-hidden="true"
                className="hidden sm:grid place-items-center rounded-full size-9 bg-white font-bold text-pine"
              >
                {s.name[0]}
              </span>
              <div className="mr-auto">
                <strong>{s.name}</strong>
                {Number.isFinite(date.getTime()) && (
                  <time
                    className="block text-xs text-slate-600"
                    dateTime={submission.submittedAt}
                  >
                    Confirmed {timeFormat.format(date)}
                  </time>
                )}
              </div>
              {submission?.url && (
                <a
                  className="link"
                  href={submission.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View work
                </a>
              )}
              <StatusBadge submission={submission} />
            </li>
          );
        })}
        {!groups[filter].length && (
          <li className="pt-2 text-sm text-slate-600">
            {filter === "Pending"
              ? "Everyone has submitted."
              : "No submissions yet."}
          </li>
        )}
      </ul>
    </section>
  );
}
