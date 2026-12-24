"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useT } from "./shared";

/** Longest the first page stays covered while its images are still coming in. */
const OPENING_LIMIT = 2500;
/** Give up on a page change that never arrives, so nobody is left waiting. */
const LEAVING_LIMIT = 15_000;

export function LogoLoader() {
  return (
    <div className="logo-loader" aria-hidden="true">
      <div className="logo-loader-board" />
      <div className="logo-loader-shadow" />
      <div className="logo-loader-mark" />
    </div>
  );
}

/** True for a plain click on a link that opens another page of this site here. */
function leavesPage(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return false;
  const link = event.target instanceof Element ? event.target.closest("a") : null;
  if (!link || !link.href || (link.target && link.target !== "_self") || link.hasAttribute("download")) return false;
  return link.origin === window.location.origin && link.pathname !== window.location.pathname;
}

export function PageLoader() {
  const t = useT();
  const pathname = usePathname();
  const [state, setState] = useState<"opening" | "leaving" | undefined>("opening");
  const [shownPath, setShownPath] = useState(pathname);

  // The new page has arrived.
  if (shownPath !== pathname) {
    setShownPath(pathname);
    setState(undefined);
  }

  useEffect(() => {
    const done = () => setState((current) => (current === "opening" ? undefined : current));
    const timer = window.setTimeout(done, document.readyState === "complete" ? 0 : OPENING_LIMIT);
    window.addEventListener("load", done);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", done);
    };
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (leavesPage(event)) setState("leaving");
    };
    // Coming back through the browser's page cache restores the old state.
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setState(undefined);
    };
    document.addEventListener("click", onClick);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  useEffect(() => {
    if (state !== "leaving") return;
    const timer = window.setTimeout(() => setState(undefined), LEAVING_LIMIT);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <div className="page-loader" data-state={state}>
      <LogoLoader />
      <span role="status" className="sr-only">
        {state && t("Đang tải trang", "Loading page")}
      </span>
    </div>
  );
}
