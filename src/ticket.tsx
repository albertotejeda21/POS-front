import type { Sale } from "./types";
import { money } from "./format";
import "./ticket.css";

import { BUSINESS_NAME } from "./config";

interface TicketProps {
  sale: Sale;
}

export function Ticket({ sale }: TicketProps) {
  const fecha = new Date(sale.createdAt).toLocaleString("es-MX");  // valor derivado: variable local

  return (
    <div className="ticket">
      <h3>{BUSINESS_NAME}</h3>
      <p>Folio #{sale.folio}</p>
      <p>{fecha}</p>
      <p>Cajero: {sale.createdBy}</p>
      <hr />
      {sale.items.map((item) => (
        <div key={item.productId} className="row">
          <span>{item.quantity} x {item.productName}</span>
          <span>{money(item.lineTotalCents)}</span>
        </div>
      ))}
      <hr />
      <div className="row"><span>Subtotal</span><span>{money(sale.subtotalCents)}</span></div>
      <div className="row"><span>IVA</span><span>{money(sale.taxCents)}</span></div>
      <div className="row"><strong>Total</strong><strong>{money(sale.totalCents)}</strong></div>
      <p>Gracias por su compra</p>
    </div>
  );
}