import type { Product } from "./types";
import { calculate } from "./calculator";
import type { SaleTotals } from "./calculator";

export interface CartLine {
  product: Product;
  quantity: number;
}
export function cartTotals(lines: CartLine[]): SaleTotals {
  if (lines.length === 0) {
    return { lines: [], subtotalCents: 0, taxCents: 0, totalCents: 0 };
  }
  return calculate(
    lines.map((l) => ({
      unitPriceCents: l.product.priceCents,
      quantity: l.quantity,
      taxType: l.product.taxType,
    }))
  );
}
export type CartAction =
| { type: "add"; product: Product }
| { type: "remove"; productId: string }
| { type: "setQuantity"; productId: string; quantity: number }
| { type: "clear" };



export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
switch (action.type) {
case "add": {
    const exists = state.some((line) => line.product.id === action.product.id);
    if (exists) {
        return state.map((line) =>
        line.product.id === action.product.id
            ? { ...line, quantity: line.quantity + 1 }
            : line
        );
    }
    return [...state, { product: action.product, quantity: 1 }];
    }

    case "remove":
    return state.filter((line) => line.product.id !== action.productId);

    case "setQuantity": {
    if (!Number.isInteger(action.quantity) || action.quantity <= 0) {
    return state.filter((line) => line.product.id !== action.productId);
    }
return state.map((line) =>
    line.product.id === action.productId
    ? { ...line, quantity: action.quantity }
    : line
    );
}
    case "clear":
    return [];

    }

    
}

