import { useEffect, useReducer, useState, useRef } from "react";
import { apiFetch, ApiError } from "./api";
import { saveCatalog, loadLocalCatalog, removePending, resetStuckSyncing} from "./offline/localStore";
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

import { syncPending, type SyncResult } from "./offline/sync";

import { updatePending} from "./offline/localStore";


import { bridge } from "./bridge";
import { printTicket, type PrintOutcome } from "./bridge/printTicket";
import { toTicketSale } from "./bridge/toTicketSale";
import { BUSINESS_NAME } from "./config";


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

  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncResult, setSyncResult] = useState<SyncResult | null>(null);
  const wasReachable = useRef<boolean>(true);

  const [printing, setPrinting] = useState(false);
  const [printMsg, setPrintMsg] = useState<string | null>(null);
    

  const messages: Record<PrintOutcome, string> = {
  bridge: "Ticket impreso",
  browser: "Impreso con el navegador (impresora no disponible)",
  failed: "No se pudo imprimir. La venta quedó guardada; usa Reimprimir.",
};


useEffect(() => {
  if (lastSale) void print(lastSale);
}, [lastSale]
);

useEffect(() => {
  resetStuckSyncing().then(runSync);
}, []);


//
async function handleRetry(id: string) {
  await updatePending(id, { status: "PENDING", lastError: null });
  runSync();
}

async function handleDiscard(sale: PendingSale) {
  const ok = window.confirm(
    `Descartar la venta ${sale.folioLocal} por ${money(sale.localTotalCents)}? Ese cobro se perderá.`
  );

  if (ok) await removePending(sale.id);
  if (offlineSale?.id === sale.id){

    setOfflineSale(null);
  }
}
//
 async function loadProducts() {
  setLoading(true);
  setError(null);
  try {
    const page = await apiFetch<Page<Product>>("/api/products?size=500");
    setProducts(page.content);
    setServerReachable(true);
    setSource("server");
    try {
      await saveCatalog(page.content);
    } catch (e) {
      console.warn("No se pudo guardar el catálogo local", e);  
    }
  } catch (e) {
    const msg = e instanceof Error ? e.message : "No se pudo cargar el catálogo";
    if (!isServerDown(e)) {
      setError(msg);                 // el servidor respondió con error: sigue alcanzable
    } else {
      setServerReachable(false);     // no responde
      const local = await loadLocalCatalog();
      if (local.length > 0) {
        setProducts(local);
        setSource("local");
      } else {
        setError(msg);
      }
    }
  } finally {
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


async function print(sale: Sale) {
  if (printing) return;
  setPrinting(true);
  setPrintMsg(null);
  try {
    const outcome = await printTicket(
      toTicketSale(sale),
      { storeName: BUSINESS_NAME },
      bridge,
    );
    setPrintMsg(messages[outcome]); 


  } finally {

    setPrinting(false );
  }
}



  return   (

    <div>
    <h1>POS cargado</h1>
    
    <p>

      {connected ? "🟢 En línea" : "🔴 Sin conexión o servidor no disponible"}
      {" · "}Pendientes: {pendingList.length}
    </p>

<button onClick={runSync} disabled={syncing || pendingList.length === 0}>
  {syncing ? "Sincronizando..." : "Sincronizar ahora"}
</button>
{syncResult && (
  <p>
    Enviadas: {syncResult.sent} · Rechazadas: {syncResult.failed} · Pendientes: {syncResult.remaining}
  </p>
)}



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
   <div>
    <div>
        Venta #{lastSale.folio} — Total ${(lastSale.totalCents / 100).toFixed(2)}
</div>
      {printMsg && <p role="status">{printMsg}</p>}

      <button onClick={() => void print(lastSale)} disabled={printing}>
      {printing ? "Imprimiendo..." : "Reimprimir"}
      </button>
            <Ticket sale={lastSale} />
          </div>
    )}
  
    </div>;




<PendingList pending={pendingList} onRetry={handleRetry} onDiscard={handleDiscard} />


{offlineSale && pendingList.some((s) => s.id === offlineSale.id) && (

  <p>
    Venta {offlineSale.folioLocal} guardada sin conexión, pendiente de enviar.
    Total {money(offlineSale.localTotalCents)}




  </p>
)}


</div>
  );

  
 async function runSync() {
  if (syncing) return;
  setSyncing(true);
  try {
    const result = await syncPending();
    setSyncResult(result);
    if (result.sent > 0) {
      await loadProducts();   // opcional: refresca catálogo y stock con datos del servidor
    }
  } finally {
    setSyncing(false);
  }
}


}

