# Notas de la Fase 6 (pos-bridge)

## Hecho
- WebSocket en 127.0.0.1:9100 con validación de Origin y token (HTTP 401/403).
- Protocolo v2: ping, print (ESC/POS CP858), readScale (simulada), errores tipados.
- Front: BridgeClient con reconexión, request con id y timeout, respaldo a window.print().

## Limitaciones conocidas
- Impresora: solo simulador a archivo (.bin); sin probar con hardware real.
- Báscula: solo FakeScalePort (1250 g fijo); SerialScalePort pendiente de hardware.
- openDrawer: NOT_IMPLEMENTED.
- Si el puente imprime pero la respuesta se pierde (timeout), el respaldo imprime doble.
- Ticket de ventas offline: no se imprime (setLastSale(null)).
- Token en VITE_*: visible en el bundle; solo práctica local.
- synchronized no protege si hay varias instancias del puente.

## Pendientes heredados
- Validar respuestas del puente con Zod (hoy `as BridgeResponse`).
- Venta por peso en el backend (hoy solo cantidades enteras).
- Selector de caja y apertura de turno desde pantalla.
- CORS definitivo, métodos de pago, retiros, CFDI 4.0, despliegue (Fase 7+).