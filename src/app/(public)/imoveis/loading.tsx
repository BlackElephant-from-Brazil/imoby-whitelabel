export default function ImoveisLoading() {
  return (
    <div className="bg-background">
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-6 lg:px-10 lg:pt-20">
        <div className="bg-muted h-3 w-24 animate-pulse" />
        <div className="bg-muted mt-4 h-12 w-2/3 animate-pulse" />
      </section>
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 pb-24 lg:grid-cols-[280px_1fr] lg:px-10">
        <div className="hidden lg:block">
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="bg-muted h-16 animate-pulse" />
            ))}
          </div>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-card border-border border">
              <div className="bg-muted aspect-[4/5] animate-pulse" />
              <div className="space-y-3 p-6">
                <div className="bg-muted h-3 w-1/3 animate-pulse" />
                <div className="bg-muted h-5 w-3/4 animate-pulse" />
                <div className="bg-muted h-4 w-1/2 animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
