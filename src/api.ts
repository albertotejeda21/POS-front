
import type { LoginResponse } from "./types";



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

const STORAGE_KEY = "pos-session";



let token: string | null = null;
export function setToken(t: string | null): void {
  token = t;
}


export function saveSession(session: LoginResponse): void {
  setToken(session.token);
  const data = {
    session,
    expiresAt: Date.now() + session.expiresInSeconds * 1000,
  };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function clearSession(): void {
  setToken(null);
  sessionStorage.removeItem(STORAGE_KEY);
}

export function restoreSession(): LoginResponse | null {
  const raw = sessionStorage.getItem(STORAGE_KEY);
  console.log("raw:", raw);
  if (raw === null) return null;

  try {
    const data = JSON.parse(raw) as { session: LoginResponse; expiresAt: number };
    if (Date.now() >= data.expiresAt) {
      clearSession();
      return null;
    }
    setToken(data.session.token);
    return data.session;
  } catch {
    clearSession();   // datos corruptos
    return null;
  }

}
const BASE_URL = "";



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


