export const CLASE = { FACTURA: 'Factura', COMPROBANTE_POS: 'Venta rápida' }

export const FORMA_PAGO = { CONTADO: 'De contado', CREDITO: 'A crédito' }

const ESTADO_PAGO = { PENDIENTE: 'Por cobrar', PARCIAL: 'Con abono', PAGADA: 'Pagada' }

const ESTADO_COTIZACION = {
  BORRADOR: 'Borrador',
  ENVIADA: 'Vigente',
  APROBADA: 'Vigente',
  RECHAZADA: 'Rechazada',
  VENCIDA: 'Vencida',
  FACTURADA_PARCIAL: 'Facturada en parte',
  FACTURADA: 'Facturada',
  ANULADA: 'Anulada',
}

export function estadoVenta(venta) {
  if (venta.estado === 'ANULADA') {
    return 'Anulada'
  }
  return ESTADO_PAGO[venta.estadoPago] || venta.estadoPago
}

function hoy() {
  const fecha = new Date()
  fecha.setMinutes(fecha.getMinutes() - fecha.getTimezoneOffset())
  return fecha.toISOString().substring(0, 10)
}

// Una cotizacion vigente cuya fecha ya paso se muestra como vencida
export function estadoCotizacion(c) {
  if (['BORRADOR', 'ENVIADA', 'APROBADA'].includes(c.estado) && c.venceEn && c.venceEn < hoy()) {
    return 'Vencida'
  }
  return ESTADO_COTIZACION[c.estado] || c.estado
}

export function sePuedeFacturar(c) {
  return ['BORRADOR', 'ENVIADA', 'APROBADA', 'VENCIDA', 'FACTURADA_PARCIAL'].includes(c.estado)
}

export function sePuedeCorregir(c) {
  return ['BORRADOR', 'ENVIADA', 'APROBADA', 'VENCIDA'].includes(c.estado) && c.facturas.length === 0
}

export { hoy }
