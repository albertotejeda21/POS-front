import { useEffect, useReducer, useState } from "react";
import { apiFetch, ApiError } from "./api";
import { saveCatalog, loadLocalCatalog } from "./offline/localStore";
import { addPendingSale, nextLocalFolio } from "./offline/localStore";

import { isServerDown } from "./offline/connectivity";
import type { PendingSale } from "./offline/types";

import { cartReducer, cartTotals, type CartLine } from "./cart";
import type { Page, Product, Sale, SaleRequest } from "./types";
import { CartView } from "./CartView";
import { ScanInput } from "./ScanInput";
import { money } from "./format";
import { Ticket } from "./ticket"
import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./offline/db";
import { useOnlineStatus } from "./offline/useOnlineStatus";
import { PendingList } from "./offline/PendingList";


import { createSale } from "./endpoints";




  export function Pos() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [saleId, setSaleId] = useState<string>(() => crypto.randomUUID());
  const [paying, setPaying] = useState<boolean>(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const [source, setSource] = useState<"server" | "local">("server");


  const [cart, dispatch] = useReducer(cartReducer, [] as CartLine[]);
  const totals = cartTotals(cart);

  const [offlineSale, setOfflineSale] = useState<PendingSale | null>(null);

  const [serverReachable, setServerReachable] = useState(true);
  const online = useOnlineStatus();
  const connected = online && serverReachable;
  const pending = useLiveQuery(() => db.pendingSales.orderBy("createdAt").toArray(), []);

  const pendingList = pending ?? [];
  const REGISTER_ID = "00000000-0000-0000-0000-000000000001";

    
  async function loadProducts() {
  setLoading(true);
  setError(null);
  try {
    const page = await apiFetch<Page<Product>>("/api/products?size=500");
    setProducts(page.content);
    setServerReachable(true)
    setSource("server");
    try {
      await saveCatalog(page.content);
      
    } catch (e) {
    if (!isServerDown(e)) {
    setError(e instanceof Error ?e.message: "no se pudo cargar el catalogo");   // el servidor respondió con un error: sigue alcanzable
  } else {
    setServerReachable(false);     // <-- no responde
    const local = await loadLocalCatalog();
  }
  }
    
    } catch (e) {
  if (!isServerDown(e)) {
    setError(e instanceof Error ? e.message : "Error desconocido");
  } else {
    const local = await loadLocalCatalog();
    if (local.length > 0) {
      setProducts(local);
      setSource("local");
    } else {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }
}
  
  finally {
    setLoading(false);
  }
}

useEffect(() => {
  loadProducts();
}, []);

  async function handleCharge() {
    if (cart.length === 0 || paying) return;
    setPaying(true);
    setPayError(null);


  const request: SaleRequest = {
    id: saleId,
    registerId: REGISTER_ID,
    items: cart.map((line) => ({ productId: line.product.id, quantity: line.quantity })),
  };

 try {
    const sale = await createSale(request);
    setLastSale(sale);
    setOfflineSale(null);
    dispatch({ type: "clear" });
    setSaleId(crypto.randomUUID());
    //
  } catch (err) {
    if (isServerDown(err)) {
      try {
  const pending: PendingSale = {
  id: request.id,
  request,
  localTotalCents: totals.totalCents,
  createdAt: new Date().toISOString(),
  status: "PENDING",
  lastError: null,
  folioLocal: nextLocalFolio(),


  };

   await addPendingSale(pending);
          setOfflineSale(pending);
          setLastSale(null);
          dispatch({ type: "clear" });
          setSaleId(crypto.randomUUID());
          setPayError(null);
        } catch {
          setPayError("No se pudo guardar la venta localmente. NO entregues el producto.");
        }
      } else {
        setPayError(err instanceof Error ? err.message : "Error desconocido");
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
    
    <p>
      {connected ? "🟢 En línea" : "🔴 Sin conexión o servidor no disponible"}
      {" · "}Pendientes: {pendingList.length}
    </p>

    <div style={{ display: "flex", gap: 24 }}>
      
    
    <section>
      <h2>Productos</h2>
      {source === "local" && <p>Sin conexión: usando el catálogo guardado</p>}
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
      
      <button onClick={loadProducts}>Recargar</button>
      

      {lastSale && (
  <> <p>
            Venta #{lastSale.folio} — Total ${(lastSale.totalCents / 100).toFixed(2)}
          </p>
        <button onClick={() => window.print()}>Imprimir ticket</button> 
<Ticket sale={lastSale} />
  </>
)}


    </div>

<PendingList pending={pendingList} />
    
{offlineSale && (
  <p>
    Venta {offlineSale.folioLocal} guardada sin conexión, pendiente de enviar.
    Total {money(offlineSale.localTotalCents)}
  </p>
)}


</div>
  );
}