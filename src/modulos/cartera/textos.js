import { pesos } from '../../config/formato'

// Lo que hizo un pago con la deuda, segun el saldo que quedo al registrarlo: si quedo saldo fue un abono,
// si quedo en cero fue el pago total. Pagos anteriores a este dato no lo tienen.
export function efectoPago(saldoDespues) {
  if (saldoDespues === null || saldoDespues === undefined) {
    return null
  }
  return Number(saldoDespues) > 0 ? 'Abono · quedó debiendo ' + pesos(saldoDespues) : 'Pago total'
}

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
