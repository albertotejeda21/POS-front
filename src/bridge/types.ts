// Estado de la conexión
export type BridgeStatus = "connecting" | "connected" | "disconnected";

// Códigos de error (espejo de ErrorCode.java)
export type BridgeErrorCode =
  | "BAD_JSON"
  | "BAD_REQUEST"
  | "UNKNOWN_TYPE"
  | "NOT_IMPLEMENTED"
  | "PRINTER_ERROR"
  | "INTERNAL"
  | "SCALE_TIMEOUT"   // nuevo
  | "SCALE_ERROR";     // nuevo

export type BridgeError = {
  code: BridgeErrorCode;
  message: string;
};

// Respuesta del puente (siempre las 4 claves)
export type BridgeResponse = {
  id: string | null;
  type: "result";
  ok: boolean;
  error: BridgeError | null;
  data: unknown;      // nuevo

};

// Tipos de petición
export type BridgeRequestType = "ping" | "print" | "openDrawer" | "readScale";

// Contrato de print
export type Align = "left" | "center" | "right";

export type PrintLine = {
  text: string;
  align?: Align;
  bold?: boolean;
};

export type PrintPayload = {
  lines: PrintLine[];
  cut?: boolean;
};