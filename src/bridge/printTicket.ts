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



        try { window.print(); return "browser"; }
        catch { return "failed"; }
    }




// 1. Si bridge.getStatus() === "connected":
//      try {
//        const res = await bridge.request("print", { lines, cut: true });
//        if (res.ok) return "bridge";
//        // res.ok === false: registrar res.error?.code (console.warn, sin datos sensibles)
//        // y caer al respaldo
//      } catch {
//        // timeout o "Conexión cerrada": caer al respaldo
//      }

// 2. Respaldo:
//      try { window.print(); return "browser"; }
//      catch { return "failed"; }



