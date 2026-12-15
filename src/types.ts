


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

export type SaleStatus = "COMPLETED" | "CANCELLED";
export type ShiftStatus = "OPEN" | "CLOSED";

export interface Register {
  id: string;
  code: string;
  name: string;
  lastFolio: number;
  active: boolean;
}

export interface SaleItemRequest { productId: string; quantity: number; }

export interface SaleRequest {
  id: string;
  registerId: string;
  items: SaleItemRequest[];
}

export interface SaleItem {
  productId: string;
  productName: string;
  unitPriceCents: number;
  //taxType: TaxType;
  quantity: number;
  lineSubtotalCents: number;
  lineTaxCents: number;
  lineTotalCents: number;
}

export interface Shift {

id: string ;
registerid: String, 
salesTotalCents: number, 
status: ShiftStatus, 
openingCents: number 
salesCount: number,
cancelledCount: number, 
cancelledTotalCents: number, 
expectedCents: number, 
countedCents: number | null, 
differenceCents: number | null 
closedBy: string | null ,
closedAt: string | null ,

}

export interface Sale {
  id: string;
  registerId: string;
  folio: number;
  status: SaleStatus;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  createdBy: string;
  createdAt: string;          // fecha ISO como texto
  cancelledBy: string | null; 
  items: SaleItem[];
  
}

/*
public record ShiftResponse(
        UUID id, UUID registerId, ShiftStatus status, long openingCents,
        String openedBy, Instant openedAt, String closedBy, Instant closedAt,
        long salesCount, long salesTotalCents,
        long cancelledCount, long cancelledTotalCents,
        long expectedCents, Long countedCents, Long differenceCents
) {}*/