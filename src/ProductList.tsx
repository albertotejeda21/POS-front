
import { useEffect, useState } from "react";
import { apiFetch, setToken } from "./api";
import type { LoginResponse, Page, Product } from "./types";

export function ProductList() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const session = await apiFetch<LoginResponse>("/api/auth/login", {
          method: "POST",
          body: { username: "admin", password: "admin12345" },
        });
        setToken(session.token);

        const page = await apiFetch<Page<Product>>("/api/products");
        setProducts(page.content);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error desconocido");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) return <p>Cargando...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <ul>
      {products.map((p) => (
        <li key={p.id}>
          {p.name}: ${(p.priceCents / 100).toFixed(2)}
        </li>
      ))}
    </ul>
  );
}