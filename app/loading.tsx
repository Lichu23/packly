export default function HomeLoading() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <div className="h-8 w-40 bg-zinc-200 rounded-lg animate-pulse" />
            <div className="h-4 w-24 bg-zinc-100 rounded-md animate-pulse mt-2" />
          </div>
          <div className="h-10 w-36 bg-zinc-200 rounded-xl animate-pulse" />
        </div>

        {/* Collections grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="bg-white border border-zinc-200 rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="h-5 w-32 bg-zinc-200 rounded-md animate-pulse" />
                  <div className="h-4 w-24 bg-zinc-100 rounded-md animate-pulse mt-2" />
                </div>
                <div className="h-5 w-16 bg-zinc-100 rounded-full animate-pulse" />
              </div>
              <div className="h-3 w-36 bg-zinc-100 rounded-md animate-pulse" />
              <div className="flex items-center justify-between mt-auto pt-2 border-t border-zinc-100">
                <div className="h-3 w-20 bg-zinc-100 rounded-md animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
