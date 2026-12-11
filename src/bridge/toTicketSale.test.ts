import { it, expect } from "vitest";
import { toTicketSale } from "./toTicketSale";
import type { Sale } from "../types"



const sale: Sale = {
    id: "s1",
    registerId: "r1",
    folio: 42,
    status: "COMPLETED",
    subtotalCents: 3103,
    taxCents: 497,
    totalCents: 3600,
    createdBy: "admin",
    createdAt: "2026-12-09T10:00:00Z",
    cancelledBy: null,
    items: [

        {
            productId: "p1",
            productName: "Refresco 600ml",
            unitPriceCents: 1800,
            quantity: 2,
            lineSubtotalCents: 3103,
            lineTaxCents: 497,
            lineTotalCents: 3600,
        },
    ],
};


it("mapea los campos de la venta", () => {
    const result = toTicketSale(sale);
    expect(result.folio).toBe("42");
    expect(result.createdAt).toBe("2026-12-09T10:00:00Z");
    expect(result.totalCents).toBe(3600);
    expect(result.taxCents).toBe(497);
    expect(result.items).toEqual([
        { name: "Refresco 600ml", quantity: 2, unitPriceCents: 1800, totalCents: 3600 },
    ]);
});



