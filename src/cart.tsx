import { useReducer } from "react";
import { cartReducer, cartTotals } from "./cart";
import type { CartLine } from "./cart";

export function Cart() {
  const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const totals = cartTotals(cart);

  return <p>Total: ${(totals.totalCents / 100).toFixed(2)}</p>;
}




