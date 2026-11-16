import { apiFetch, ApiError } from "./api";
import type { Register, Shift, Product, SaleRequest, Sale } from "./types";




export function listRegisters(): Promise<Register[]> {
  return apiFetch<Register[]>("/api/registers");
}

export async function currentShift(registerId: string): Promise<Shift | null> {
  try {
    return await apiFetch<Shift>(
      `/api/shifts/current?registerId=${encodeURIComponent(registerId)}`
    );
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}

export function openShift(registerId: string, openingCents: number): Promise<Shift> {
  return apiFetch<Shift>("/api/shifts/open", {
    method: "POST",
    body: { registerId, openingCents },
  });

}
export function getProductByBarcode(barcode: string): Promise<Product> {
  return apiFetch<Product>(`/api/products/barcode/${encodeURIComponent(barcode)}`);
}


export function createSale(req: SaleRequest): Promise<Sale> {
  return apiFetch<Sale>("/api/sales", {
    method: "POST",
    body: req,
  });
}


export async function findProductByBarcode(barcode: string): Promise<Product | null> {
  try {
    return await getProductByBarcode(barcode);
  } catch (e) {
    if (e instanceof ApiError && e.status === 404) return null;
    throw e;
  }
}



/*

export interface SaleRequest {
  id: string;
  registerId: string;
  items: SaleItemRequest[];
}*/
// createSale(req: SaleRequest) POST /api/sales

