import type { BridgeResponse, PrintPayload } from "./types";
import type { TicketSale, TicketOptions } from "./ticketLines";   // exporta estos tipos desde ticketLines.ts
import { buildTicketLines } from "./ticketLines";

export type PrintOutcome = "bridge" | "browser" | "failed";

export type PrintBridge = {
    getStatus(): string;
    request(type: "print", payload: PrintPayload): Promise<BridgeResponse>;
};

export async function printTicket(
    sale: TicketSale,
    opts: TicketOptions,
    bridge: PrintBridge,
): Promise<PrintOutcome> {


    const lines = buildTicketLines(sale, opts);

    if (bridge.getStatus() === "connected") {

        try {
            
            const res = await bridge.request("print", { lines, cut: true });

            if (res.ok) return "bridge";
            console.warn("puente rechazo la impresion", res.error?.code)
        }
        catch {

        }
    }

        try { 
//await new Promise<void>((r) => setTimeout(r, 250));

            window.print()
            
            ; return "browser"; }
        catch { return "failed"; }
    }






