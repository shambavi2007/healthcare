export function SkeletonCard() {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
      <div className="h-4 bg-slate-200 rounded w-1/3 mb-4" />
      <div className="h-8 bg-slate-200 rounded w-1/2" />
    </div>
  );
}

export function SkeletonTable({ rows = 5, inCard = false }) {
  const content = (
    <>
      {!inCard && <div className="p-4 border-b border-slate-100"><div className="h-5 bg-slate-200 rounded w-1/4" /></div>}
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-4 flex gap-4">
            <div className="h-4 bg-slate-200 rounded flex-1" />
            <div className="h-4 bg-slate-200 rounded w-24" />
            <div className="h-4 bg-slate-200 rounded w-20" />
          </div>
        ))}
      </div>
    </>
  );
  return inCard ? <div className="animate-pulse">{content}</div> : (
    <div className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">{content}</div>
  );
}

export function SkeletonChart() {
  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 animate-pulse">
      <div className="h-5 bg-slate-200 rounded w-1/4 mb-6" />
      <div className="h-64 bg-slate-100 rounded-xl" />
    </div>
  );
}
