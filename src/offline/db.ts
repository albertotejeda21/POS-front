import Dexie, { type EntityTable } from "dexie";
import type { Product } from "../types";
import type { PendingSale } from "./types";


export const db = new Dexie("pos") as Dexie & {
  products: EntityTable<Product, "id">;
  pendingSales: EntityTable<PendingSale, "id">;
};

db.version(1).stores({
  products: "id, barcode, name",
  pendingSales: "id, status, createdAt",
});