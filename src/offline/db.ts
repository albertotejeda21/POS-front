import Dexie, { type EntityTable } from "dexie";
import type { Product } from "../types";
import type { PendingSale, SyncedSale } from "./types";


export const db = new Dexie("pos") as Dexie & {
  products: EntityTable<Product, "id">;
  pendingSales: EntityTable<PendingSale, "id">;
  syncedSales: EntityTable<SyncedSale, "id">;
};

db.version(1).stores({
  products: "id, barcode, name",
  pendingSales: "id, status, createdAt",
});

db.version(2).stores({
  products: "id, barcode, name",
  pendingSales: "id, status, createdAt",
  syncedSales: "id, syncedAt",
});