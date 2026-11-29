// Convierte el formulario de la compra en lo que espera el servidor
export function compraAPeticion(datos, productos, gastos, pago, orden) {
  const lineas = []
  for (const l of productos) {
    const linea = { cantidad: Number(l.cantidad), costo: l.costo === '' ? null : Number(l.costo) }
    if (l.ordenLinea) {
      linea.ordenLinea = l.ordenLinea
    } else {
      linea.item = l.item
    }
    if (l.presentacion && !l.ordenLinea) {
      linea.presentacion = l.presentacion
    }
    if (l.variable && l.contenido !== '') {
      linea.contenido = Number(l.contenido)
    }
    lineas.push(linea)
  }
  for (const g of gastos) {
    lineas.push({ concepto: g.concepto, descripcion: g.descripcion, valor: Number(g.valor), impuesto: g.impuesto || null })
  }
  const precios = []
  for (const l of productos) {
    if (l.precioNuevo !== '' && Number(l.precioNuevo) !== Number(l.precioVenta)) {
      precios.push({ item: l.item, precio: Number(l.precioNuevo) })
    }
  }
  const credito = datos.formaPago === 'CREDITO'
  const abono = credito ? Number(pago.abono || 0) : 0
  const saleDinero = !credito || abono > 0
  return {
    proveedor: datos.proveedor ? datos.proveedor.codigo : null,
    factura: datos.factura,
    fecha: datos.fecha || null,
    bodega: datos.bodega || null,
    formaPago: datos.formaPago,
    vencimiento: credito && datos.vencimiento ? datos.vencimiento : null,
    observaciones: datos.observaciones,
    cuenta: saleDinero ? pago.cuenta : null,
    medio: saleDinero ? pago.medio : null,
    referencia: saleDinero ? pago.referencia : null,
    abono,
    lineas,
    precios,
    recibida: Boolean(datos.recibida),
    orden: orden ? orden.codigo : null,
  }
}
