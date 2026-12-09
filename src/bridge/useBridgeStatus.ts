import { useSyncExternalStore } from "react";
import { bridge } from "./index";
import type { BridgeStatus } from "./types";

export function useBridgeStatus(): BridgeStatus {
  return useSyncExternalStore(
    (cb) => bridge.subscribe(cb),
    () => bridge.getStatus(),
  );
}