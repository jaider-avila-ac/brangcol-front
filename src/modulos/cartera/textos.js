export const ESTADO_FACTURA = { PENDIENTE: 'Por cobrar', PARCIAL: 'Con abono', PAGADA: 'Pagada', VENCIDA: 'Vencida' }

export const TIPO_RECIBO = { ABONO: 'Recibo de caja', ANTICIPO: 'Anticipo', CONTADO: 'Pago de contado' }

export function estadoFactura(f) {
  if (f.estado === 'VENCIDA') {
    return 'Vencida hace ' + f.diasVencida + (f.diasVencida === 1 ? ' día' : ' días')
  }
  return ESTADO_FACTURA[f.estado] || f.estado
}

export const CONCEPTOS_CREDITO = [
  { valor: 1, texto: 'Devolución de productos' },
  { valor: 2, texto: 'Anulación de la factura' },
  { valor: 3, texto: 'Rebaja de precio' },
  { valor: 4, texto: 'Descuento' },
  { valor: 6, texto: 'Otro' },
]

export const CONCEPTOS_DEBITO = [
  { valor: 1, texto: 'Intereses' },
  { valor: 2, texto: 'Gastos por cobrar' },
  { valor: 3, texto: 'Cambio del valor' },
  { valor: 4, texto: 'Otro' },
]
