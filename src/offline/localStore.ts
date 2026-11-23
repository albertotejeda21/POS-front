import { db } from "./db";
import type { Product } from "../types";
import type { PendingSale } from "./types";

export async function saveCatalog(products: Product[]): Promise<void> {
  await db.transaction("rw", db.products, async () => {
    await db.products.clear();
    await db.products.bulkPut(products);
  });
}

export async function findLocalByBarcode(barcode: string): Promise<Product | null> {
  const found = await db.products.where("barcode").equals(barcode).first();
  return found ?? null;
}

export async function addPendingSale(sale: PendingSale): Promise<void> {
  await db.pendingSales.add(sale);
}

export async function listPending(): Promise<PendingSale[]> {
  return db.pendingSales.orderBy("createdAt").toArray();
}

export async function countPending(): Promise<number> {
  return db.pendingSales.count();
}

export async function loadLocalCatalog(): Promise<Product[]> {
  return db.products.toArray();
}


export function nextLocalFolio(): string {
  const current = Number(localStorage.getItem("localFolio") ?? "0");
  const next = current + 1;
  localStorage.setItem("localFolio", String(next));
  return "L-" + String(next).padStart(4, "0");
}

export async function updatePending(id: string, changes: Partial<PendingSale>): Promise<void> {
  await db.pendingSales.update(id, changes);
}

export async function removePending(id: string): Promise<void> {
  await db.pendingSales.delete(id);
}

export async function resetStuckSyncing(): Promise<void> {
  await db.pendingSales.where("status").equals("SYNCING").modify({ status: "PENDING" });
}