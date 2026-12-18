import { BridgeClient } from "./bridgeClient";

export const bridge = new BridgeClient(
  import.meta.env.VITE_BRIDGE_URL,
  import.meta.env.VITE_BRIDGE_TOKEN,
);

