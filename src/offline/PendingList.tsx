import type { PendingSale } from "../offline/types";
import { money } from "../format";

interface PendingListProps {
  pending: PendingSale[];
}

export function PendingList({ pending }: PendingListProps) {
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
          </li>
        ))}
      </ul>
    </section>
  );
}