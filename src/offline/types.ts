import type { SaleRequest } from "../types";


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