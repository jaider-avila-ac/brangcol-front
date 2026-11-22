import { fecha } from '../../config/formato'

const FORMA = { CONTADO: 'De contado', CREDITO: 'A crédito' }

// Una venta o una cotizacion quedan con la misma forma para imprimirlas
export function deVenta(v) {
  const datos = [
    { etiqueta: 'Fecha', valor: fecha(v.fecha) },
    { etiqueta: 'Forma de pago', valor: FORMA[v.formaPago] },
  ]
  if (v.vencimiento) {
    datos.push({ etiqueta: 'Vence', valor: fecha(v.vencimiento) })
  }
  if (v.vendedor) {
    datos.push({ etiqueta: 'Vendedor', valor: v.vendedor })
  }
  if (v.cotizacionNumero) {
    datos.push({ etiqueta: 'Cotización', valor: v.cotizacionNumero })
  }
  const pagos = []
  for (const p of v.pagos) {
    pagos.push({ texto: p.origen === 'PAGO' ? p.medio + (p.referencia ? ' ref. ' + p.referencia : '') : 'Saldo a favor', valor: p.valor })
  }
  return {
    titulo: v.clase === 'COMPROBANTE_POS' ? 'Comprobante de venta' : 'Factura de venta',
    numero: v.numero,
    anulada: v.estado === 'ANULADA',
    datos,
    cliente: {
      nombre: v.cliente,
      documento: v.clienteDocumento,
      direccion: [v.clienteDireccion, v.clienteMunicipio].filter(Boolean).join(', '),
      telefono: v.clienteTelefono,
      correo: v.clienteCorreo,
      consumidorFinal: v.consumidorFinal,
    },
    lineas: v.lineas,
    mostrarTotal: true,
    totales: { subtotal: v.subtotal, descuento: v.descuento, impuesto: v.impuesto, total: v.total },
    pagos,
    saldo: v.formaPago === 'CREDITO' && v.estado !== 'ANULADA' ? v.saldo : null,
    condiciones: null,
    observaciones: v.observaciones,
  }
}

export function deCotizacion(c) {
  const datos = [
    { etiqueta: 'Fecha', valor: fecha(c.fecha) },
    { etiqueta: 'Válida hasta', valor: fecha(c.venceEn) },
  ]
  if (c.vendedor) {
    datos.push({ etiqueta: 'Vendedor', valor: c.vendedor })
  }
  return {
    titulo: 'Cotización',
    numero: c.numero + (c.revision > 1 ? ' v' + c.revision : ''),
    anulada: c.estado === 'ANULADA',
    datos,
    cliente: {
      nombre: c.cliente,
      documento: c.clienteDocumento,
      direccion: c.clienteDireccion,
      telefono: c.clienteTelefono,
      correo: c.clienteCorreo,
      consumidorFinal: false,
    },
    lineas: c.lineas,
    mostrarTotal: c.mostrarTotal,
    totales: { subtotal: c.subtotal, descuento: c.descuento, impuesto: c.impuesto, total: c.total },
    pagos: [],
    saldo: null,
    condiciones: c.condiciones,
    observaciones: c.observaciones,
  }
}
