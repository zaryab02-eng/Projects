export default function ProgressBar({ count, total }) {
  const percent = Math.round((count / (total || 1)) * 100);
  return (
    <div className="text-sm font-medium">
      <div className="flex justify-between mb-2 gap-4">
        <span>
          {count} of {total} submitted
        </span>
        <strong>{percent}%</strong>
      </div>
      <div
        role="progressbar"
        aria-label="Submission progress"
        aria-valuenow={percent}
        className="h-2 rounded-full bg-slate-200 overflow-hidden"
      >
        <div
          className="h-full rounded-full bg-teal-500"
          style={{ width: percent + "%" }}
        />
      </div>
    </div>
  );
}
