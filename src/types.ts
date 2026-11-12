export interface LoginResponse {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  role: "OWNER" | "CASHIER";
}

export interface Product {
  id: string;
  barcode: string;
  name: string;
  priceCents: number;
  taxType: "IVA_16" | "IVA_0" | "EXENTO";
  active: boolean;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  number: number;
  size: number;
}