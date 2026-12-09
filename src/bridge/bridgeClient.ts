import type { BridgeRequestType, BridgeResponse, BridgeStatus } from "./types";

type Listener = (status: BridgeStatus) => void;

type Pending = {
  resolve: (r: BridgeResponse) => void;
  reject: (e: Error) => void;
  timer: ReturnType<typeof setTimeout>;
};

export class BridgeClient {
private socket: WebSocket | null = null;
private status: BridgeStatus = "disconnected";
private listeners = new Set<Listener>();
private readonly url: string;
private readonly token: string;
private retryDelay = 1000;
private retryTimer: ReturnType<typeof setTimeout> | null = null;
private closedByUser = false;
private pending = new Map<string, Pending>();



  constructor(url: string, token: string) {
    this.url = url;
    this.token = token;
  }

  getStatus(): BridgeStatus {
    return this.status;
  }


subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
    this.listeners.delete(listener);
    };
}



connect(): void {
    if (this.socket) return;
        this.closedByUser = false;

       

    this.setStatus("connecting");
    const socket = new WebSocket(
    `${this.url}?token=${encodeURIComponent(this.token)}`,
    );
    this.socket = socket;

    
    socket.onopen = () => {
    this.retryDelay = 1000;
    this.setStatus("connected");
    };
 


  socket.onmessage = (event) => {
  if (typeof event.data !== "string") return;
  let res: BridgeResponse;
  try {
    res = JSON.parse(event.data) as BridgeResponse;
  } catch {
    return;
  }
  if (res.id === null) return; // BAD_JSON: no corresponde a ninguna petición
  const p = this.pending.get(res.id);
  if (!p) return;
  clearTimeout(p.timer);
  this.pending.delete(res.id);
  p.resolve(res);
};

   socket.onclose = () => {

    this.socket = null;
    this.setStatus("disconnected");
    if (!this.closedByUser) {
    this.scheduleReconnect();
          }
  for (const p of this.pending.values()) {
  clearTimeout(p.timer);
  p.reject(new Error("Conexión cerrada"));
  }
  this.pending.clear();

    };
    
    // onerror: no hace falta, onclose siempre se dispara después
  }
close(): void {
  this.closedByUser = true;
  if (this.retryTimer) {
    clearTimeout(this.retryTimer);
    this.retryTimer = null;
  }
  const socket = this.socket;
  this.socket = null;
  if (socket) {
    socket.onopen = null;
    socket.onmessage = null;
    socket.onclose = null;
    socket.close();
  }
  for (const p of this.pending.values()) {
    clearTimeout(p.timer);
    p.reject(new Error("Conexión cerrada"));
  }
  this.pending.clear();
  this.setStatus("disconnected");
}

    private scheduleReconnect(): void {
    if (this.retryTimer) return; // ya hay uno pendiente
    this.retryTimer = setTimeout(() => {
      this.retryTimer = null;
      this.connect();
    }, this.retryDelay);
    this.retryDelay = Math.min(this.retryDelay * 2, 15000);
  }



  

    private setStatus(next: BridgeStatus): void {
    if (next === this.status) return;
    this.status = next;
    for (const listener of this.listeners) {
    listener(next);
    }
  }

  request(type: BridgeRequestType, payload?: unknown): Promise<BridgeResponse> {
  const socket = this.socket;
  if (this.status !== "connected" || !socket) {
    return Promise.reject(new Error("Puente desconectado"));
  }

  const id = crypto.randomUUID();

  return new Promise<BridgeResponse>((resolve, reject) => {
    const timer = setTimeout(() => {
      this.pending.delete(id);
      reject(new Error("Timeout esperando al puente"));
    }, 5000);

    this.pending.set(id, { resolve, reject, timer });
    socket.send(JSON.stringify({ id, type, payload }));
  });
}


}