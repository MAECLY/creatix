/**
 * Server-rendered stand-in for a tool page while its client part waits for
 * the query string (`useSearchParams` bails out of static rendering up to the
 * nearest Suspense boundary). It keeps the tool's <h1> and description in the
 * static HTML for crawlers and no-JS visitors; the client part replaces it
 * with the same heading once hydrated.
 */
export default function ToolPageFallback({ title, description }: { title: string; description: string }) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">{title}</h1>
        <p className="text-zinc-400 text-lg">{description}</p>
      </div>
      <div className="flex justify-center py-12" aria-hidden="true">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-cyan-500 border-t-transparent" />
      </div>
    </div>
  );
}
