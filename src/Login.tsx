import { useState } from "react";
import { apiFetch, setToken, saveSession, ApiError } from "./api";
import type { LoginResponse } from "./types";


interface LoginProps {
  onLogin: (session: LoginResponse) => void;
}

export function Login({ onLogin }: LoginProps) {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const session = await apiFetch<LoginResponse>("/api/auth/login", 
      { 
      method: "POST",
      body: formData });

     saveSession(session);   
      onLogin(session)
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "No se pudo conectar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Iniciar sesión</h2>
      <label htmlFor="username">Usuario</label>
      <input id="username" type="text" value={formData.username}
             onChange={handleChange} required />
      <label htmlFor="password">Contraseña</label>
      <input id="password" type="password" value={formData.password}
             onChange={handleChange} required />
      {error && <p>{error}</p>}
      <button type="submit" disabled={loading}>Entrar</button>
    </form>
  );
}