"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false during the static (server) render and hydration, true afterwards in the browser. */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}
