import {
  ArrowUpRight,
  CheckCheck,
  Clock3,
  CalendarDays,
  AlarmClock,
} from "lucide-react";
import { displayDate, localDate } from "../../utils/dates";
export default function AssignmentDetails({ assignment: a, complete }) {
  const late = !complete && a.dueDate < localDate();
  const soon = !complete && !late && a.dueDate <= localDate(2);
  const Icon = complete
    ? CheckCheck
    : late
      ? AlarmClock
      : soon
        ? Clock3
        : CalendarDays;
  const color = complete
    ? "bg-teal-50 text-pine"
    : late
      ? "bg-rose-50 text-rose-800"
      : soon
        ? "bg-amber-50 text-amber-900"
        : "bg-indigo-50 text-indigo-800";
  return (
    <div className="min-w-0">
      <div className="flex gap-x-4 gap-y-2 items-center flex-wrap text-sm font-semibold mb-2">
        <span
          className={
            "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs " +
            color
          }
        >
          <Icon size={15} />
          {late ? "Overdue · " : soon ? "Due soon · " : "Due "}
          <time dateTime={a.dueDate}>{displayDate(a.dueDate)}</time>
        </span>
        <a href={a.driveLink} className="link" target="_blank" rel="noreferrer">
          Open Drive <ArrowUpRight size={16} />
        </a>
      </div>
      <h2>{a.title}</h2>
      <p className="text-sm leading-6 text-slate-600 mt-1 whitespace-pre-line">
        {a.description}
      </p>
    </div>
  );
}
