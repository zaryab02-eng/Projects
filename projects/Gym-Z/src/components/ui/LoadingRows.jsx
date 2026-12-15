export default function LoadingRows() {
  return (
    <div role="status" aria-label="Loading" className="space-y-3 motion-safe:animate-pulse">
      {[0, 1, 2].map(row => (
        <div key={row} className="flex items-center gap-4 p-4 rounded-xl2 bg-ink-800">
          <div className="h-11 w-11 rounded-full bg-ink-700" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/5 rounded-full bg-ink-700" />
            <div className="h-2 w-1/4 rounded-full bg-ink-700" />
          </div>
        </div>
      ))}
    </div>
  );
}
