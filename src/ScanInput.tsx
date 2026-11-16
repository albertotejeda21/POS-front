import { useEffect, useRef, useState } from "react";
import { findProductByBarcode } from "./endpoints";
import type { Product } from "./types";

interface ScanInputProps {
  onProduct: (product: Product) => void;
}

export function ScanInput({ onProduct }: ScanInputProps) {
  const [code, setCode] = useState<string>("");
  const [message, setMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();      // foco al montar
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed =code.trim() ;
    if (trimmed === "" || busy  )  return;
    

    setBusy(true);
    setMessage(null);
    try {
      const product = await findProductByBarcode(trimmed)
      if (product === null) {
        setMessage(`Código no encontrado: ${trimmed}`);
      } else if (!product.active) {
        setMessage(`producto desactivado${product.name}`);
      } else {
        onProduct(product);
      }
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setCode("");
      setBusy(false);
      inputRef.current?.focus();    // listo para el siguiente escaneo
    }
  }


  return (
    <form onSubmit={handleSubmit}>
      <input
        ref={inputRef}
        value={code}
        onChange={(e) => setCode(e.target.value)}
        placeholder="Escanea o escribe el código"
        disabled={busy}
      />
      {message && <p>{message}</p>}
    </form>
  );
}




/*
stados: code (texto del input), message (string | null, para “no encontrado”) y busy (boolean).

handleSubmit:

e.preventDefault().
const trimmed = code.trim(); si está vacío, no hagas nada.
Llama a findProductByBarcode(trimmed) (la versión que devuelve Product | null).
Si es null: setMessage("Código no encontrado: ...").
Si existe: onProduct(product) y limpia el mensaje.
En finally: setCode("") para dejar listo el siguiente escaneo, y setBusy(false).
catch: errores reales (401, red) van a message.


*/




