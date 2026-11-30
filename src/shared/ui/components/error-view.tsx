"use client";

import { messages } from "../messages.nb";
import { Button } from "./button";
import { standaloneLinkClasses } from "./link";

// What a page that failed to render shows (`error.tsx`, `global-error.tsx`):
// the fact and two ways on, and nothing of the error itself (NFR-5). «Til
// Hjem» is a plain link, so the app is loaded afresh.
export function ErrorView({ retry }: { retry: () => void }) {
  const text = messages.errorPage;
  return (
    <>
      <h1 className="text-title max-640:text-title-mobile">{text.heading}</h1>
      <p className="mt-4 max-w-measure text-lede text-ink-2">{text.body}</p>
      <div className="mt-6 flex flex-col items-start gap-4">
        <Button onClick={retry}>{text.retry}</Button>
        <a href="/" className={standaloneLinkClasses}>
          {text.home}
        </a>
      </div>
    </>
  );
}
