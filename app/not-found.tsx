import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <h1 className="display text-5xl">Not found</h1>
      <Link href="/" className="mt-4 inline-block font-semibold text-cobalt">← Back to the home page</Link>
    </div>
  );
}
