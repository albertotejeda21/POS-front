import type { Sale } from "../types";
import type { TicketSale } from "./ticketLines";

export function toTicketSale(sale: Sale): TicketSale {
  return {
    folio: String(sale.folio),
    createdAt: sale.createdAt,
    totalCents: sale.totalCents,
    taxCents: sale.taxCents,
    items: sale.items.map((i) => ({
      name: i.productName,
      quantity: i.quantity,
      unitPriceCents: i.unitPriceCents,
      totalCents: i.lineTotalCents,
    })),
  };
}