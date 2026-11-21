import { ApiError } from "../api";

export function isServerDown(e: unknown): boolean {
  if (!(e instanceof ApiError)) return true;   // no llegó respuesta HTTP: sin red
  return e.status === 502 || e.status === 503 || e.status === 504;
}