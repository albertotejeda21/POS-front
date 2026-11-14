


export type TaxType = "IVA_16" | "IVA_0" | "EXENTO";

export interface SaleTotals {
  lines: LineTotals[];
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export interface LineInput {
  unitPriceCents: number;
  quantity: number;
  taxType: TaxType;
}

export interface LineTotals {
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
}

export function calculate(inputs: LineInput[]): SaleTotals {
  if (inputs.length === 0) {
    throw new Error("La venta no tiene líneas");
  }
  const lines = inputs.map(calculateLine);
  return {
    lines,
    subtotalCents: lines.reduce((acc, l) => acc + l.subtotalCents, 0),
    taxCents: lines.reduce((acc, l) => acc + l.taxCents, 0),
    totalCents: lines.reduce((acc, l) => acc + l.totalCents, 0),
  };
}

function divideRoundHalfUp(numerator: number, denominator: number): number {
  return Math.floor((numerator + denominator / 2) / denominator);
}

export function calculateLine(input: LineInput): LineTotals {
  if (!Number.isInteger(input.quantity) || input.quantity <= 0) {
    throw new Error("La cantidad debe ser un entero mayor a 0");
  }
  if (!Number.isInteger(input.unitPriceCents) || input.unitPriceCents < 0) {
    throw new Error("El precio debe ser un entero no negativo");
  }

  const total = input.unitPriceCents * input.quantity;

  let tax = 0;
  if (input.taxType === "IVA_16") {
    tax = total - divideRoundHalfUp(total * 100, 116);
  }

  return { subtotalCents: total - tax, taxCents: tax, totalCents: total };
}
