export const ESTADO_PAGO = { PENDIENTE: 'Por pagar', PARCIAL: 'Con abono', PAGADA: 'Pagada' }

export const FORMA_PAGO = { CONTADO: 'De contado', CREDITO: 'A crédito' }

export const TIPO_PAGO = { PAGO_PROVEEDOR: 'Pago', ANTICIPO_PROVEEDOR: 'Anticipo' }

// Lo que se muestra en la lista: anulada manda sobre el estado del pago
export function estadoCompra(compra) {
  if (compra.estado === 'ANULADA') {
    return 'Anulada'
  }
  return ESTADO_PAGO[compra.estadoPago] || compra.estadoPago
}

export const ESTADO_RECEPCION = { NO_APLICA: 'No lleva mercancía', PENDIENTE: 'Por recibir', PARCIAL: 'Recibida en parte', RECIBIDA: 'Recibida' }

export const ESTADO_ORDEN = { EMITIDA: 'Enviada', PARCIAL: 'Comprada en parte', COMPRADA: 'Comprada', ANULADA: 'Anulada' }
