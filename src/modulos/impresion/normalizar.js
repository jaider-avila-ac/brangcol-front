import { fecha } from '../../config/formato'

const FORMA = { CONTADO: 'De contado', CREDITO: 'A crédito' }

// Un trabajo por medida se cuenta en piezas, no en la unidad del material
function conPiezas(lineas) {
  return lineas.map((l) => (l.medida && l.medida.alto ? { ...l, unidad: 'pieza' } : l))
}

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
    lineas: conPiezas(v.lineas),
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
    lineas: conPiezas(c.lineas),
    mostrarTotal: c.mostrarTotal,
    totales: { subtotal: c.subtotal, descuento: c.descuento, impuesto: c.impuesto, total: c.total },
    pagos: [],
    saldo: null,
    condiciones: c.condiciones,
    observaciones: c.observaciones,
  }
}

function hoy() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

// Cuenta de cobro: los trabajos con su fecha y los abonos; deja claro que no es una factura
export function deCuenta(c) {
  const r = c.resumen
  const lineas = []
  let subtotal = 0
  let descuento = 0
  let impuesto = 0
  for (const t of c.trabajos) {
    lineas.push({ ...t.linea, descripcion: fecha(t.fecha) + ' · ' + t.linea.descripcion })
    subtotal += Number(t.linea.subtotal)
    descuento += Number(t.linea.descuento)
    impuesto += Number(t.linea.impuesto)
  }
  const pagos = []
  for (const a of c.abonos) {
    if (a.estado === 'ACTIVO') {
      pagos.push({ texto: 'Pago ' + fecha(a.fecha) + (a.saldoDespues === null ? '' : Number(a.saldoDespues) > 0 ? ' (abono)' : ' (pago total)'), valor: a.valor })
    }
  }
  return {
    titulo: 'Cuenta de cobro',
    numero: r.numero,
    anulada: r.estado === 'ANULADA',
    aviso: 'Este documento no es una factura de venta',
    datos: [
      { etiqueta: 'Fecha', valor: fecha(hoy()) },
      { etiqueta: 'Abierta el', valor: fecha(r.fecha) },
    ],
    cliente: { nombre: r.cliente, documento: c.clienteDocumento, direccion: c.clienteDireccion, telefono: c.clienteTelefono, correo: c.clienteCorreo, consumidorFinal: false },
    lineas: conPiezas(lineas),
    mostrarTotal: true,
    totales: { subtotal, descuento, impuesto, total: r.total },
    pagos,
    saldo: r.falta,
    condiciones: null,
    observaciones: c.observaciones,
  }
}

// Orden de compra para enviar al proveedor: lo pedido, sus costos y la entrega
export function deOrden(o) {
  const datos = [{ etiqueta: 'Fecha', valor: fecha(o.fecha) }]
  if (o.entrega) {
    datos.push({ etiqueta: 'Entregar el', valor: fecha(o.entrega) })
  }
  if (o.bodega) {
    datos.push({ etiqueta: 'Entregar en', valor: o.bodega })
  }
  const lineas = []
  for (const l of o.lineas) {
    lineas.push({ ...l, precio: l.costo, descuentoPorcentaje: 0 })
  }
  return {
    titulo: o.tipo === 'REPOSICION' ? 'Orden de reposición' : 'Orden de compra',
    numero: o.numero + (o.revision > 1 ? ' v' + o.revision : ''),
    anulada: o.estado === 'ANULADA',
    etiquetaTercero: 'Proveedor',
    datos,
    cliente: {
      nombre: o.proveedor || 'Por definir',
      documento: o.proveedorDocumento,
      direccion: o.proveedorDireccion,
      telefono: o.proveedorTelefono,
      correo: o.proveedorCorreo,
      consumidorFinal: false,
    },
    lineas,
    mostrarTotal: true,
    totales: { subtotal: o.subtotal, descuento: 0, impuesto: o.impuesto, total: o.total },
    pagos: [],
    saldo: null,
    condiciones: o.condiciones,
    observaciones: o.observaciones,
  }
}
