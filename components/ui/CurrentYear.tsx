"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/**
 * The current year. Read only in the browser: cacheComponents won't let `new Date()`
 * run during the prerender, so the server renders nothing and the client fills it in.
 */
export function CurrentYear() {
  const year = useSyncExternalStore(
    noop,
    () => new Date().getFullYear(),
    () => null,
  );
  return <span>{year}</span>;
}
