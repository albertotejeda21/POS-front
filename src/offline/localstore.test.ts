import "fake-indexeddb/auto";          // siempre la primera línea
import { describe, it, expect, beforeEach } from "vitest";
import { db } from "./db";
import {
  saveCatalog, loadLocalCatalog, findLocalByBarcode,
  addPendingSale, listPending, nextLocalFolio,
} from "./localStore";
import type { Product } from "../types";
import type { PendingSale } from "./types";

// datos de prueba (helpers para no repetir)
const product = (id: string, barcode: string): Product => ({
  id, barcode, name: `p${id}`, priceCents: 1000, taxType: "IVA_16", active: true,
});

const pendingSale = (id: string, createdAt: string): PendingSale => ({
  id,
  request: { id, registerId: "r1", items: [{ productId: "1", quantity: 1 }] },
  localTotalCents: 1000,
  createdAt,
  status: "PENDING",
  lastError: null,
  folioLocal: "L-0001",
});

beforeEach(async () => {
  await db.products.clear();
  await db.pendingSales.clear();
  localStorage.clear();
});

describe("catálogo local", () => {
  it("guarda y carga los productos", async () => {
    await saveCatalog([product("1", "111"), product("2", "222")]);
    expect(await loadLocalCatalog()).toHaveLength(2);
  });

  it("saveCatalog reemplaza el catálogo anterior", async () => {
    await saveCatalog([product("1", "111"), product("2", "222")]);
    await saveCatalog([product("3", "333")]);
    expect(await loadLocalCatalog()).toHaveLength(1);
  });

  it("findLocalByBarcode encuentra un código existente", async () => {
    await saveCatalog([product("1", "111")]);
    expect((await findLocalByBarcode("111"))?.id).toBe("1");
  });

  it("findLocalByBarcode devuelve null si no existe", async () => {
    expect(await findLocalByBarcode("999")).toBeNull();
  });
});

describe("cola de ventas pendientes", () => {
  it("guarda una venta y la lista", async () => {
    await addPendingSale(pendingSale("a", "2026-01-01T10:00:00Z"));
    expect(await listPending()).toHaveLength(1);
  });

  it("las lista ordenadas por fecha", async () => {
    await addPendingSale(pendingSale("b", "2026-01-01T11:00:00Z"));
    await addPendingSale(pendingSale("a", "2026-01-01T10:00:00Z"));
    const ids = (await listPending()).map((s) => s.id);
    expect(ids).toEqual(["a", "b"]);
  });

  it("rechaza un id repetido", async () => {
    await addPendingSale(pendingSale("a", "2026-01-01T10:00:00Z"));
    await expect(addPendingSale(pendingSale("a", "2026-01-01T10:00:00Z"))).rejects.toThrow();
  });
});

describe("folio local", () => {
  it("es consecutivo", () => {
    expect(nextLocalFolio()).toBe("L-0001");
    expect(nextLocalFolio()).toBe("L-0002");
  });
});