import type { SaleRequest, Sale } from "../types";



export interface SyncedSale {
  id: string;               // mismo UUID de la venta
  folioLocal: string;       // "L-0001"
  serverFolio: number;      // folio definitivo
  localTotalCents: number;
  serverTotalCents: number;
  diffCents: number;        // serverTotalCents - localTotalCents
  syncedAt: string;         // ISO
  sale: Sale;               // opcional: la venta completa, para reimprimir el ticket
}

export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  role: "OWNER" | "CASHIER";
}


export type PendingStatus = "PENDING" | "SYNCING" | "ERROR";

export interface PendingSale {
  id: string;
  request: SaleRequest;
  localTotalCents: number;
  createdAt: string;
  status: PendingStatus;
  lastError: string | null;
  folioLocal: string;
}