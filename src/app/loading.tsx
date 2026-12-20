export default function Loading() {
  return (
    <main className="mx-auto max-w-6xl px-4 pt-16 sm:px-5">
      <div className="shimmer h-8 w-64 rounded-lg" />
      <div className="shimmer mt-4 h-4 w-96 max-w-full rounded-lg" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="card h-56 p-4">
            <div className="shimmer size-11 rounded-xl" />
            <div className="shimmer mt-4 h-4 w-2/3 rounded-md" />
            <div className="shimmer mt-2 h-3 w-full rounded-md" />
            <div className="shimmer mt-1.5 h-3 w-4/5 rounded-md" />
          </div>
        ))}
      </div>
    </main>
  );
}
