import Link from "next/link";
export default function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-6 py-24">
      <h1 className="text-3xl font-bold text-white">Not found</h1>
      <Link href="/" className="mt-4 inline-block text-ember-400">← Back to the home page</Link>
    </div>
  );
}
