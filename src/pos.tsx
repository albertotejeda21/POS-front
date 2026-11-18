import { useEffect, useReducer, useState } from "react";
import { apiFetch, ApiError } from "./api";
import { saveCatalog } from "./offline/localStore";



import { cartReducer, cartTotals, type CartLine } from "./cart";
import type { Page, Product, Sale } from "./types";
import { CartView } from "./CartView";
import { ScanInput } from "./ScanInput";
import { Ticket } from "./ticket"


import { createSale } from "./endpoints";

const REGISTER_ID = "00000000-0000-0000-0000-000000000001";




 export function Pos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [saleId, setSaleId] = useState<string>(() => crypto.randomUUID());
  const [paying, setPaying] = useState<boolean>(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [lastSale, setLastSale] = useState<Sale | null>(null);


 const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const totals = cartTotals(cart);


  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);
        setError(null);
        const page = await apiFetch<Page<Product>>("/api/products");
        setProducts(page.content);
        await saveCatalog(page.content);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);


  async function handleCharge() {
    if (cart.length === 0 || paying) return;

    setPaying(true);
    setPayError(null);
    try {
      const sale = await createSale({
        id: saleId,
        registerId: REGISTER_ID,
        items: cart.map((line) => ({
          productId: line.product.id,
          quantity: line.quantity,
        })),
      });

      setLastSale(sale);
      dispatch({ type: "clear" });
      setSaleId(crypto.randomUUID());
    } catch (err) {
      if (err instanceof ApiError) {
        setPayError(err.message);
      } else {
        setPayError("No se pudo conectar. Reintenta: no se duplicará el cobro.");
      }
    } finally {
      setPaying(false);
    }
  }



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
        <button onClick={handleCharge} disabled={cart.length === 0 || paying}>
          {paying ? "Cobrando..." : "Cobrar"}
        </button>
        {payError && <p>{payError}</p>}
      
      
      {lastSale && (
  <> <p>
            Venta #{lastSale.folio} — Total ${(lastSale.totalCents / 100).toFixed(2)}
          </p>
    <button onClick={() => window.print()}>Imprimir ticket</button>
    //<Ticket sale={lastSale} />
  </>
)}

        



      </div>
    </div>
  );
}