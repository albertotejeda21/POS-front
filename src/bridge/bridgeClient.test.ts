import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { BridgeClient } from "./bridgeClient";
import { buildTicketLines } from "./ticketLines";
import { printTicket } from "./printTicket";
import { bridge } from ".";


class FakeWebSocket {
    static instances: FakeWebSocket[] = [];

    onopen: (() => void) | null = null;
    onmessage: ((e: { data: string }) => void) | null = null;
    onclose: (() => void) | null = null;
    sent: string[] = [];
    url: string;

    constructor(url: string) {
        this.url = url;
        FakeWebSocket.instances.push(this);
    }

    send(data: string) {
        this.sent.push(data);
    }
    close() { }

    open() {
        this.onopen?.();
    }

    receive(obj: unknown) {
        this.onmessage?.({ data: JSON.stringify(obj) });
    }

    drop() {
        this.onclose?.();
    }
}

beforeEach(() => {
    vi.useFakeTimers();
    FakeWebSocket.instances = [];
    vi.stubGlobal("WebSocket", FakeWebSocket as unknown as typeof WebSocket);
});

afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
});

it("pasa de connecting a connected", () => {
    const client = new BridgeClient("ws://x", "t");
    client.connect();
    expect(client.getStatus()).toBe("connecting");
    FakeWebSocket.instances[0]!.open();
    expect(client.getStatus()).toBe("connected");
});

it("rechaza por timeout a los 5 s", async () => {
    const client = new BridgeClient("ws://x", "t");
    client.connect();
    FakeWebSocket.instances[0]!.open();

    const p = client.request("ping");
    const assertion = expect(p).rejects.toThrow("Timeout");  // atrapa el rechazo ANTES de avanzar
    vi.advanceTimersByTime(5000);
    await assertion;
});

it("rechaza al instante si no está conectado", async () => {
    const client = new BridgeClient("ws://x", "t");
    await expect(client.request("ping")).rejects.toThrow("desconectado");
});

it("reconecta con backoff creciente", () => {
    const client = new BridgeClient("ws://x", "t");
    client.connect();
    FakeWebSocket.instances[0]!.drop();
    expect(FakeWebSocket.instances).toHaveLength(1);

    vi.advanceTimersByTime(1000);
    expect(FakeWebSocket.instances).toHaveLength(2);

    FakeWebSocket.instances[1]!.drop();
    vi.advanceTimersByTime(1999);
    expect(FakeWebSocket.instances).toHaveLength(2);   // aún no
    vi.advanceTimersByTime(1);
    expect(FakeWebSocket.instances).toHaveLength(3);   // a los 2000 ms
});

it("rechaza las pendientes cuando se cae la conexión", async () => {
    const client = new BridgeClient("ws://x", "t");
    client.connect();
    const ws = FakeWebSocket.instances[0]!;
    ws.open();

    const p = client.request("ping");
    const assertion = expect(p).rejects.toThrow("Conexión cerrada");
    ws.drop();
    await assertion;
});

it("tras close() no reconecta", () => {
    const client = new BridgeClient("ws://x", "t");
    client.connect();
    FakeWebSocket.instances[0]!.open();
    client.close();

    vi.advanceTimersByTime(20000);
    expect(FakeWebSocket.instances).toHaveLength(1);
    expect(client.getStatus()).toBe("disconnected");
});

it("fecha inválida no imprime 'Invalid Date'", () => {
    const lines = buildTicketLines(
        { folio: "L-1", createdAt: "basura", items: [], totalCents: 0, taxCents: 0 },
        { storeName: "Tienda" });
    expect(lines.some(l => l.text.includes("Invalid"))).toBe(false);
});

