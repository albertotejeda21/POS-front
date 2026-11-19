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

