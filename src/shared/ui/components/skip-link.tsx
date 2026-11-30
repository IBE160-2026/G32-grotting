import { messages } from "../messages.nb";

// The first focusable element on every page (UX-DR20), hidden until it has
// focus. It targets `<main id="hovedinnhold">`.
export function SkipLink() {
  return (
    <a
      href="#hovedinnhold"
      className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:inline-flex focus:min-h-control-height focus:items-center focus:border focus:border-ink focus:bg-ink focus:px-5 focus:text-button focus:text-ground"
    >
      {messages.skipLink}
    </a>
  );
}
