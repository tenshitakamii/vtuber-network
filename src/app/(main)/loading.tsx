export default function MainLoading() {
  return (
    <div className="flex flex-col gap-4 p-4 animate-pulse">
      <div className="h-14 bg-bg-card/30 rounded-xl border border-border-dark" />
      <div className="h-10 bg-bg-card/20 rounded-xl border border-border-dark" />
      {[1, 2, 3].map((i) => (
        <div key={i} className="flex gap-3 p-4 border-b border-border-dark">
          <div className="w-11 h-11 rounded-full bg-bg-card/40 shrink-0" />
          <div className="flex-1 flex flex-col gap-2">
            <div className="h-4 w-1/3 bg-bg-card/40 rounded" />
            <div className="h-3 w-full bg-bg-card/30 rounded" />
            <div className="h-3 w-2/3 bg-bg-card/30 rounded" />
            <div className="h-40 w-full bg-bg-card/20 rounded-xl mt-2" />
          </div>
        </div>
      ))}
    </div>
  );
}
