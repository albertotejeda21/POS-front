import { useEffect, useRef, useState } from "react";
import { findProductByBarcode } from "./endpoints";
import type { Product } from "./types";
import { findLocalByBarcode } from "./offline/localStore";
import { isServerDown } from "./offline/connectivity";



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

async function lookup(code: string): Promise<Product | null> {
  try {
    return await findProductByBarcode(code);
  } catch (e) {
    if (!isServerDown(e)) throw e;
    return await findLocalByBarcode(code);
  }
}

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed =code.trim() ;
    if (trimmed === "" || busy  )  return;
    

    setBusy(true);
    setMessage(null);
    
    try {
      const product = await lookup(trimmed);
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


