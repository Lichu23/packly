export default function CollectionDetailLoading() {
  return (
    <div className="min-h-screen bg-zinc-50">
      <div className="max-w-3xl mx-auto px-4 py-10">
        {/* Back link */}
        <div className="h-5 w-28 bg-zinc-200 rounded-md animate-pulse mb-8" />

        {/* Collection header card */}
        <div className="bg-white border border-zinc-200 rounded-2xl p-6 mb-8">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="h-7 w-48 bg-zinc-200 rounded-lg animate-pulse" />
              <div className="h-4 w-32 bg-zinc-100 rounded-md animate-pulse mt-2" />
            </div>
            <div className="h-6 w-20 bg-zinc-100 rounded-full animate-pulse" />
          </div>
          <div className="h-4 w-44 bg-zinc-100 rounded-md animate-pulse mb-4" />
          <div className="flex items-center justify-between">
            <div className="h-3 w-20 bg-zinc-100 rounded-md animate-pulse" />
            <div className="h-1.5 w-40 bg-zinc-100 rounded-full animate-pulse" />
          </div>
        </div>

        {/* Items section header */}
        <div className="flex items-center justify-between mb-4">
          <div className="h-5 w-12 bg-zinc-200 rounded-md animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-8 w-28 bg-zinc-100 rounded-lg animate-pulse" />
            <div className="h-8 w-24 bg-zinc-200 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Items grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
              <div className="w-full aspect-square bg-zinc-100 animate-pulse" />
              <div className="p-3">
                <div className="h-4 w-14 bg-zinc-100 rounded-full animate-pulse mb-1.5" />
                <div className="h-3 w-20 bg-zinc-50 rounded-md animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
