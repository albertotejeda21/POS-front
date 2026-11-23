import type { PendingSale } from "../offline/types";
import { money } from "../format";

interface PendingListProps {
  pending: PendingSale[];
  onRetry:(id: string) => void;
  onDiscard: (sale: PendingSale) => void; 
}

export function PendingList({ pending, onRetry, onDiscard }: PendingListProps) {
  if (pending.length === 0) return <p>No hay ventas pendientes</p>;

  return (
    <section>
      <h3>Pendientes de enviar ({pending.length})</h3>
      <ul>
        {pending.map((s) => (
          <li key={s.id}>
            {s.folioLocal} — {new Date(s.createdAt).toLocaleTimeString("es-MX")} —{" "}
            {money(s.localTotalCents)} — {s.status}
            {s.status === "ERROR" && s.lastError && <span> ({s.lastError})</span>}
            <>
            <button onClick={() => onRetry(s.id)}>Reintentar</button>{" "}
            <button onClick={() => onDiscard(s)}>Descartar</button>
</>
          
          </li>
        ))}
      </ul>
    </section>
  );
}