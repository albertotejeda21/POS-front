import { createSale } from "../endpoints";
import { apiFetch, ApiError } from "../api";

import { isServerDown } from "./connectivity";
import { listPending, updatePending, removePending } from "./localStore";
import type { PendingSale } from "./types";
import { db } from "./db";


export interface SyncResult {
  sent: number;      // enviadas y borradas de la cola
  failed: number;    // rechazadas por el servidor (quedan en ERROR)
  remaining: number; // siguen PENDING (por falta de conexión)
}

type OneResult = "SENT" | "REJECTED" | "SERVER_DOWN" | "UNAUTHORIZED";
let syncing = false;   // exclusión mutua: una sincronización a la vez

async function syncOne(sale: PendingSale): Promise<OneResult> {

  await updatePending(sale.id, { status: "SYNCING", lastError: null });

  try {
    const serverSale = await createSale(sale.request);
    // diferencia de total: compara serverSale.totalCents con sale.localTotalCents
    if (serverSale.totalCents !== sale.localTotalCents) {
      console.warn("Total distinto", sale.folioLocal, sale.localTotalCents, serverSale.totalCents);
    }
      await db.syncedSales.put({
      id: sale.id,
      folioLocal: sale.folioLocal,
      serverFolio: serverSale.folio,
      localTotalCents: sale.localTotalCents,
      serverTotalCents: serverSale.totalCents,
      diffCents: serverSale.totalCents - sale.localTotalCents,
      syncedAt: new Date().toISOString(),
      sale:serverSale
    });
    await db.pendingSales.delete(sale.id);
    
    return "SENT";
  } catch (err) {

     if (err instanceof ApiError && err.status === 401) {
      await updatePending(sale.id, { status: "PENDING" });
      return "UNAUTHORIZED";
    }
    
    if (isServerDown(err)) {
      await updatePending(sale.id, { status: "PENDING" });
      return "SERVER_DOWN";
    }
    await updatePending(sale.id, {
      status: "ERROR",
      lastError: err instanceof Error ? err.message : "Error desconocido",
    });
    return "REJECTED";
  }
}

export async function syncPending(): Promise<SyncResult> {
  const result: SyncResult = { sent: 0, failed: 0, remaining: 0 };
  if (syncing) return result;
  syncing = true;
  try {
    const queue = (await listPending()).filter((s) => s.status === "PENDING");
    for (let i = 0; i < queue.length; i++) {
      const outcome = await syncOne(queue[i]!);
      if (outcome === "SENT") result.sent++;
      else if (outcome === "REJECTED") result.failed++;
      else {
        // servidor caído: detén todo; las que faltan quedan pendientes
        result.remaining = queue.length - i;
        break;
      }
    }
    return result;
  } finally {
    syncing = false;
  }
}