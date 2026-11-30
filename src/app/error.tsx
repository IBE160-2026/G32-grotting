"use client";

import { ErrorView } from "@/shared/ui/components/error-view";

// A page that throws, on the server or in the browser: the shell of the layout
// stays, and the error's own text is never shown (NFR-1, NFR-5).
export default function ErrorPage({
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorView retry={retry} />;
}
