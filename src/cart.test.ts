import { describe, it, expect } from "vitest";
import { cartReducer, cartTotals, type CartLine } from "./cart";
import type { Product } from "./types";

const p1: Product = { id: "1", barcode: "111", name: "refresco", priceCents: 1800, taxType: "IVA_16", active: true };
const p2: Product = { id: "2", barcode: "222", name: "agua", priceCents: 1000, taxType: "IVA_0", active: true };

describe("cartReducer", () => {
  it("agregar el mismo producto dos veces suma cantidad", () => {
    let s: CartLine[] = [];
    s = cartReducer(s, { type: "add", product: p1 });
    s = cartReducer(s, { type: "add", product: p1 });
    expect(s).toHaveLength(1);
    expect(s[0]?.quantity).toBe(2);queueMicrotask
  });

  it("dos productos distintos dan dos líneas", () => {
    let s: CartLine[] = [];
    s = cartReducer(s, { type: "add", product: p1 });
    s = cartReducer(s, { type: "add", product: p2 });
    expect(s).toHaveLength(2);
  });

  it("setQuantity a 0 quita la línea", () => {
    const s = cartReducer([{ product: p1, quantity: 3 }], { type: "setQuantity", productId: "1", quantity: 0 });
    expect(s).toHaveLength(0);
  });

  it("remove de un id inexistente no cambia nada", () => {
    const antes: CartLine[] = [{ product: p1, quantity: 1 }];
    const s = cartReducer(antes, { type: "remove", productId: "999" });
    expect(s).toEqual(antes);
  });

  it("no muta el estado original", () => {
    const antes: CartLine[] = [{ product: p1, quantity: 1 }];
    const copia = structuredClone(antes);
    cartReducer(antes, { type: "add", product: p1 });
    expect(antes).toEqual(copia);
  });
});

describe("cartTotals", () => {
  it("2 x 1800 con IVA 16", () => {
    const t = cartTotals([{ product: p1, quantity: 2 }]);
    expect(t.totalCents).toBe(3600);
    expect(t.subtotalCents).toBe(3103);
    expect(t.taxCents).toBe(497);
  });

  it("carrito vacío da 0", () => {
    expect(cartTotals([]).totalCents).toBe(0);
  });
});