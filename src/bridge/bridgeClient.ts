import type { BridgeStatus } from "./types";

type Listener = (status: BridgeStatus) => void;

export class BridgeClient {
private socket: WebSocket | null = null;
private status: BridgeStatus = "disconnected";
private listeners = new Set<Listener>();
private readonly url: string;
private readonly token: string;
private retryDelay = 1000
private retryTimer: ReturnType<typeof setTimeout> | null = null;
private closedByUser = false;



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
    socket.onclose = () => {
    this.socket = null;
    this.setStatus("disconnected");
    if (!this.closedByUser) {
    this.scheduleReconnect();
          
          }


    };

    
    // onerror: no hace falta, onclose siempre se dispara después
  }

    close(): void {
    this.closedByUser = true;
    this.socket?.close();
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
}