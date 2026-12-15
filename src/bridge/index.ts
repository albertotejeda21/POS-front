import { BridgeClient } from "./bridgeClient";

export const bridge = new BridgeClient(
  import.meta.env.VITE_BRIDGE_URL,
  import.meta.env.VITE_BRIDGE_TOKEN,
);

(window as unknown as { bridge: typeof bridge }).bridge = bridge;