import { describe, it, expect, beforeEach } from "vitest";
import { saveSession, restoreSession, clearSession } from "./api";
import type { LoginResponse } from "./types";

const session: LoginResponse = {
  token: "abc",
  tokenType: "Bearer",
  expiresInSeconds: 3600,
  role: "CASHIER",
};

beforeEach(() => {
  sessionStorage.clear();
  clearSession();
});

describe("sesión", () => {
  it("saveSession + restoreSession devuelve la misma sesión", () => {
    saveSession(session);
    expect(restoreSession()).toEqual(session);
  });

  it("sin nada guardado devuelve null", () => {
    expect(restoreSession()).toBeNull();
  });

  it("una sesión vencida devuelve null y limpia el storage", () => {
    sessionStorage.setItem(
      "pos-session",
      JSON.stringify({ session, expiresAt: Date.now() - 1000 })
    );
    expect(restoreSession()).toBeNull();
    expect(sessionStorage.getItem("pos-session")).toBeNull();
  });

  it("JSON corrupto devuelve null sin lanzar", () => {
    sessionStorage.setItem("pos-session", "{esto no es json");
    expect(restoreSession()).toBeNull();
  });

  it("clearSession vacía el storage", () => {
    saveSession(session);
    clearSession();
    expect(sessionStorage.getItem("pos-session")).toBeNull();
  });
});