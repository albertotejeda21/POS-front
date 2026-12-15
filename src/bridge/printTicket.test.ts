import { describe, it, expect, vi, afterEach } from "vitest";
import { printTicket } from "./printTicket";
import type { PrintBridge } from "./printTicket";

const sale = {
  folio: "L-0001",
  createdAt: "2026-12-09T10:00:00Z",
  items: [{ name: "Refresco 600ml", quantity: 2, unitPriceCents: 1800, totalCents: 3600 }],
  totalCents: 3600,
  taxCents: 497,
};
const opts = { storeName: "Mi tiendita" };

afterEach(() => {
  vi.restoreAllMocks();
});

it("conectado y ok:true imprime por el puente", async () => {
  const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

  const fakeBridge: PrintBridge = {
    getStatus: () => "connected",
    request: async () => ({ id: "1", type: "result", ok: true, error: null, data:null }),
  };

  const outcome = await printTicket(sale, opts, fakeBridge);

  expect(outcome).toBe("bridge");
  expect(printSpy).not.toHaveBeenCalled();
});



it("desconectado usa window.print", async () => {
  const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
  const requestSpy = vi.fn();

  const fakeBridge: PrintBridge = {
    getStatus: () => "disconnected",
    request: requestSpy,
  };

  const outcome = await printTicket(sale, opts, fakeBridge);

  expect(outcome).toBe("browser");
  expect(printSpy).toHaveBeenCalledTimes(1);
  expect(requestSpy).not.toHaveBeenCalled();
});

it("ok:false cae al respaldo", async () => {
  const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
  const fakeBridge: PrintBridge = {
    getStatus: () => "connected",
    request: async () => ({
      id: "1", type: "result", ok: false, data: null ,
      error: { code: "PRINTER_ERROR", message: "x"},
    }),
  };

  expect(await printTicket(sale, opts, fakeBridge)).toBe("browser");
  expect(printSpy).toHaveBeenCalledTimes(1);
});

it("request que rechaza cae al respaldo", async () => {
  const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});
  const fakeBridge: PrintBridge = {
    getStatus: () => "connected",
    request: async () => {
      throw new Error("Timeout");
    },
  };

  expect(await printTicket(sale, opts, fakeBridge)).toBe("browser");
  expect(printSpy).toHaveBeenCalledTimes(1);
});