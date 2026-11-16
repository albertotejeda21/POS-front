import { useEffect, useReducer, useState } from "react";
import { apiFetch } from "./api";
import { cartReducer, cartTotals, type CartLine } from "./cart";
import type { Page, Product } from "./types";
import { CartView } from "./CartView";
import { ScanInput } from "./ScanInput";


export function Pos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const totals = cartTotals(cart);

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const page = await apiFetch<Page<Product>>("/api/products");
        setProducts(page.content);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error}</p>;

  return   (

    <div>
    <h1>POS cargado</h1>

    
  <div style={
    
    { display: "flex", gap: 24 }}>
    <section>
      <h2>Productos</h2>
      <ScanInput onProduct={(p) => dispatch({ type: "add", product: p })} />
      <ul>
        {products.map((p) => (
          <li key={p.id}>
            {p.name} — ${(p.priceCents / 100).toFixed(2)}{" "}
            <button onClick={() => dispatch({ type: "add", product: p })}>
              Agregar
            </button>
          </li>
        ))}
      </ul>
    </section>

    <CartView cart={cart} totals={totals} dispatch={dispatch} />
  </div>
    </div>

);

}