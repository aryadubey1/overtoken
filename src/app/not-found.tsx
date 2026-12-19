import Link from "next/link";

export default function NotFound() {
  return (
    <div className="sheet px-4 py-16 sm:px-8">
      <h1 className="text-3xl font-bold">We have nothing at this address</h1>
      <p className="mt-3 mb-6">The link may be cut off. You can make a new report in a minute.</p>
      <Link href="/" className="button button-main">
        Check my LLM bill
      </Link>
    </div>
  );
}
