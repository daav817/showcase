/** The link back to the top of the page that ends a long section. Browsers scroll to the top for #top by themselves. */
export function ToTop({ className = "mt-6" }: { className?: string }) {
  return (
    <p className={`text-right text-sm ${className}`}>
      <a href="#top" className="group inline-flex items-center gap-2 py-1.5 font-semibold hover:text-signal-ink">
        <span className="grid h-7 w-7 place-items-center border-2 border-ink bg-card group-hover:bg-ink group-hover:text-paper" aria-hidden>
          <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.25"><path d="M8 14V3M3 8l5-5 5 5" /></svg>
        </span>
        Back to top
      </a>
    </p>
  );
}
