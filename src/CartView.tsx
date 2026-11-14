import type { Dispatch } from "react";
import type { CartAction, CartLine } from "./cart";
import type { SaleTotals } from "./calculator";



interface CartViewProps {
  cart: CartLine[];
  totals: SaleTotals;
  dispatch: Dispatch<CartAction>;
}

const money = (cents: number) => `$${(cents / 100).toFixed(2)}`;

export function CartView({ cart, totals, dispatch }: CartViewProps) {
  return (
    <section>
      <h2>Carrito</h2>
      {cart.length === 0 ? (
        <p>Carrito vacío</p>
      ) : (
        <ul>
          {cart.map((line) => (
            <li key={line.product.id}>
              {line.product.name} — {money(line.product.priceCents * line.quantity)}{" "}
              <button
                onClick={() =>
                  dispatch({
                    type: "setQuantity",
                    productId: line.product.id,
                    quantity: line.quantity - 1,
                  })
                }
              >
                −
              </button>
              {" "}{line.quantity}{" "}
              <button
                onClick={() =>
                  dispatch({
                    type: "setQuantity",
                    productId: line.product.id,
                    quantity: line.quantity + 1,
                  })
                }
              >
                +
              </button>{" "}
              <button onClick={() => dispatch({ type: "remove", productId: line.product.id })}>
                Quitar
              </button>
            </li>
          ))}
        </ul>
      )}
      <p>Subtotal: {money(totals.subtotalCents)}</p>
      <p>IVA: {money(totals.taxCents)}</p>
      <p><strong>Total: {money(totals.totalCents)}</strong></p>
      <button onClick={() => dispatch({ type: "clear" })} disabled={cart.length === 0}>
        Vaciar
      </button>
    </section>
  );
}