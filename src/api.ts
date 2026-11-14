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

// Spring devuelve la paginación con más campos; solo declaramos los que usamos
export interface Page<T> {
  content: T[];
  totalElements: number;
  number: number;
  size: number;
}


const BASE_URL = "";

let token: string | null = null;
export function setToken(t: string | null): void {
  token = t;


}
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}


interface Options {
  method?: string;
  body?: unknown;
}


export async function apiFetch<T>(path: string, options: Options = {}): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) headers["Content-Type"] = "application/json";
  if (token !== null) headers["Authorization"] = `Bearer ${token}`;

  const init: RequestInit = {
    method: options.method ?? "GET",
    headers,
  };
  if (options.body !== undefined) {
    init.body = JSON.stringify(options.body);
  }

  const res = await fetch(`${BASE_URL}${path}`, init);

  if (!res.ok) {
    let message = `Error ${res.status}`;
    try {
    const problem = (await res.json()) as { detail?: string };
      if (problem.detail) message = problem.detail;
    } catch {
      // la respuesta no traía JSON (por ejemplo un 401 sin cuerpo): dejamos el mensaje por defecto
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

