import { useState } from "react";
import { Search } from "lucide-react";
import { localDate } from "../../utils/dates";
import { submittedCount } from "../../utils/selectors";
import { useApp } from "../../context/useApp";

export default function AssignmentList({ Card, action }) {
  const { assignments, user } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("");
  const admin = user.role === "admin";
  const visible = assignments.filter((a) => {
    const complete = admin
      ? submittedCount(a) === a.studentIds.length
      : !!a.submissions[user.id];
    const matches = {
      "": true,
      done: complete,
      pending: !complete,
      late: !complete && a.dueDate < localDate(),
    };
    return (
      matches[status] &&
      (a.title + " " + a.description)
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    );
  });
  if (sort) visible.sort((a, b) => a[sort].localeCompare(b[sort]));
  if (!assignments.length)
    return (
      <div className="sheet p-8 text-center space-y-4">
        <p className="pb-4">
          {admin
            ? "Create your first assignment to start tracking submissions."
            : "Nothing assigned yet. Check back after your professor posts work."}
        </p>
        {action}
      </div>
    );
  return (
    <>
      <div className="flex gap-2 flex-wrap mb-4 text-sm">
        <label className="relative grow basis-full sm:basis-52">
          <Search size={18} className="absolute left-3 top-3 text-slate-500" />
          <input
            type="search"
            className="w-full pl-10"
            aria-label="Search assignments"
            placeholder="Search assignments"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <select
          className="grow sm:grow-0"
          aria-label="Filter by status"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All statuses</option>
          <option value="pending">
            {admin ? "Incomplete" : "Not submitted"}
          </option>
          <option value="done">{admin ? "Complete" : "Submitted"}</option>
          <option value="late">Overdue</option>
        </select>
        <select
          className="grow sm:grow-0"
          aria-label="Sort by"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="">Sort by</option>
          <option value="dueDate">Due date</option>
          <option value="title">Title A–Z</option>
        </select>
        {action}
      </div>
      <section aria-label="Assignments" className="sheet">
        {visible.map((a) => (
          <Card key={a.id} assignment={a} />
        ))}
        {!visible.length && (
          <div className="p-8 text-center" role="status">
            No matching assignments.{" "}
            <button
              className="link"
              onClick={() => {
                setQuery("");
                setStatus("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </section>
    </>
  );
}
