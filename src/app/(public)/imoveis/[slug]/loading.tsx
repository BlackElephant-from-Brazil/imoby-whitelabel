export default function PropertyDetailLoading() {
  return (
    <div className="bg-background pb-16">
      <div className="mx-auto max-w-7xl px-6 pt-8 lg:px-10">
        <div className="bg-muted h-3 w-48 animate-pulse" />
      </div>
      <div className="mx-auto max-w-7xl px-6 pt-6 lg:px-10">
        <div className="bg-muted aspect-[16/10] animate-pulse" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-12 lg:grid-cols-[1fr_380px] lg:px-10">
        <div className="space-y-5">
          <div className="bg-muted h-3 w-1/2 animate-pulse" />
          <div className="bg-muted h-12 w-3/4 animate-pulse" />
          <div className="bg-muted h-4 w-1/3 animate-pulse" />
          <div className="bg-muted mt-6 h-32 w-full animate-pulse" />
          <div className="bg-muted h-48 w-full animate-pulse" />
        </div>
        <div className="bg-muted h-72 w-full animate-pulse" />
      </div>
    </div>
  );
}
