import type { PrintLine } from "./types";

const COLUMNS = 48;

export type TicketSale = {
    folio: string;
    createdAt: string;
    items: { name: string; quantity: number; unitPriceCents: number; totalCents: number }[];
    totalCents: number;
    taxCents: number;
};


export type TicketOptions = {
    storeName: string;


}

export function buildTicketLines(sale: TicketSale, opts: TicketOptions): PrintLine[] {
    const lines: PrintLine[] = [];

    lines.push({ text: opts.storeName, align: "center", bold: true });
    lines.push({ text: `Folio ${sale.folio}`, align: "center" });
    lines.push({ text: `Fecha: ${formatDate(sale.createdAt)}`, align: "center" });

    lines.push({ text: "-".repeat(COLUMNS) });          // sin align ni bold

    for (const item of sale.items) {
        lines.push({ text: twoColumns(`${item.quantity} x ${item.name}`, money(item.totalCents)) });
    }
    lines.push({ text: "-".repeat(COLUMNS) });


    lines.push({ text: twoColumns("IVA", money(sale.taxCents)) });
    lines.push({ text: twoColumns("TOTAL", money(sale.totalCents)), bold: true })


    lines.push({ text: "" });
    lines.push({ text: "gracias por su compra", align: "center" });



    return lines;

}
function money(cents: number): string {
    return (cents / 100).toFixed(2);


}

function pad2(n: number): string {
    return String(n).padStart(2, "0");
}

function formatDate(iso: string): string {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "--/--/---- --:--";
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
}



function twoColumns(left: string, right: string): string {
    const space = COLUMNS - right.length;
    return left.slice(0, space - 1).padEnd(space) + right;





}

