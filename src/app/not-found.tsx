import Link from "next/link";
import { SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <SearchX className="h-10 w-10 text-text-muted" />
      <h1 className="mt-4 text-xl font-semibold text-text-primary">Account not found</h1>
      <p className="mt-1 text-sm text-text-muted">This account isn&apos;t in the monitored book.</p>
      <Link
        href="/"
        className="mt-5 rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
      >
        Back to Command Center
      </Link>
    </div>
  );
}
