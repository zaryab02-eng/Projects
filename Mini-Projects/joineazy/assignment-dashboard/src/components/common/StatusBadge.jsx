export default function StatusBadge({ submission }) {
  return (
    <span
      className={
        "inline-flex rounded-full text-xs font-bold px-3 py-1 " +
        (submission ? "bg-teal-100 text-pine" : "bg-amber-100 text-amber-900")
      }
    >
      {submission ? "Submitted" : "Not submitted"}
    </span>
  );
}
