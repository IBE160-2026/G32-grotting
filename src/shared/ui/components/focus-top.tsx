"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// A full page load starts at the top of the document; a client-side navigation
// leaves focus on the link that was followed. This puts it back at the top, so
// the next Tab reaches the skip link (UX-DR20). The first page is left alone.
// Render it ahead of the page: its effect then runs first, and a focus move of
// the new page's own wins.
export function FocusTopOnNavigation() {
  const pathname = usePathname();
  const shown = useRef(pathname);

  useEffect(() => {
    if (shown.current === pathname) return;
    shown.current = pathname;
    // <body> can take focus only while it has a tabindex; keeping it would
    // draw a ring and make the page a target of a click.
    const { body } = document;
    body.setAttribute("tabindex", "-1");
    body.focus({ preventScroll: true });
    body.removeAttribute("tabindex");
  }, [pathname]);

  return null;
}
