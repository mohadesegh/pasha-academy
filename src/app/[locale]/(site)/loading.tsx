import { PageLoader } from "@/components/ui/page-loader";

/** Shown while a page of the public site renders on the server; clears the fixed header. */
export default function Loading() {
  return <PageLoader className="min-h-[80vh] pb-16 pt-32" />;
}
