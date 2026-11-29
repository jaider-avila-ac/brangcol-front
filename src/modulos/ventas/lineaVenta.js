import { productosApi } from '../productos/api'

let siguienteClave = 1

function precioPresentacion(producto, presentacion) {
  if (!presentacion) {
    return Number(producto.precioVenta || 0)
  }
  if (presentacion.precioVenta !== null && presentacion.precioVenta !== undefined) {
    return Number(presentacion.precioVenta)
  }
  return Math.round(Number(producto.precioVenta || 0) * Number(presentacion.factor) * 100) / 100
}

// Linea de un producto del catalogo con el precio de su unidad base
export async function lineaDeProducto(consultas, codigo) {
  const producto = await consultas.fetchQuery({
    queryKey: ['producto', codigo],
    queryFn: () => productosApi.obtener(codigo),
    staleTime: 60 * 1000,
  })
  const presentaciones = []
  for (const u of producto.unidades || []) {
    if (u.paraVenta !== false) {
      presentaciones.push({ ...u, precio: precioPresentacion(producto, u) })
    }
  }
  let medida = null
  if (producto.formaCobro && producto.formaCobro !== 'UNIDAD') {
    const cobro = await consultas.fetchQuery({
      queryKey: ['medida', codigo],
      queryFn: () => productosApi.medida(codigo),
      staleTime: 60 * 1000,
    })
    medida = {
      forma: cobro.formaCobro,
      anchoFijo: cobro.anchoFijo === null ? null : Number(cobro.anchoFijo),
      valorProducto: cobro.valorCm2 === null ? null : Number(cobro.valorCm2),
      ancho: '',
      alto: '',
      valorCm2: '',
      factorPrecio: null,
    }
  }
  return {
    clave: siguienteClave++,
    item: producto.codigo,
    nombre: producto.nombre,
    unidad: producto.unidadSimbolo,
    precioBase: Number(producto.precioVenta || 0),
    referencia: medida ? null : Number(producto.precioVenta || 0),
    minimoBase: producto.precioMinimo === null || producto.precioMinimo === undefined ? null : Number(producto.precioMinimo),
    costoBase: Number(producto.costoPromedio || 0),
    manejaInventario: producto.manejaInventario,
    unidadCodigo: producto.unidad,
    en: '',
    factor: 1,
    presentaciones,
    presentacion: '',
    cantidad: '1',
    precio: medida ? '' : String(Number(producto.precioVenta || 0)),
    descuento: '',
    tarifa: Number(producto.tarifaImpuesto || 0),
    medida,
    materiales: [],
  }
}

// Servicio o producto que no esta en el catalogo
export function lineaLibre() {
  return { clave: siguienteClave++, libre: true, nombre: '', cantidad: '1', precio: '', descuento: '', tarifa: 0, impuesto: '', materiales: [] }
}

// Linea pendiente de una cotizacion que se va a facturar
export function lineaDeCotizacion(l) {
  return {
    clave: siguienteClave++,
    cotizacionLinea: l.orden,
    item: l.item,
    nombre: l.descripcion,
    unidad: l.unidad.toLowerCase(),
    presentaciones: [],
    presentacion: '',
    cantidad: String(Number(l.cantidad) - Number(l.facturada || 0)),
    maximo: Number(l.cantidad) - Number(l.facturada || 0),
    precio: String(Number(l.precio)),
    descuento: Number(l.descuentoPorcentaje) > 0 ? String(Number(l.descuentoPorcentaje)) : '',
    tarifa: Number(l.impuestoPorcentaje || 0),
  }
}

// Linea de una cotizacion que se va a corregir: queda igual que al escribirla
export function lineaParaCorregir(l, producto) {
  const base = producto ? { ...producto, clave: siguienteClave++ } : lineaLibre()
  const elegida = l.presentacion && base.presentaciones ? base.presentaciones.find((p) => p.unidad === l.presentacion) : null
  return {
    ...base,
    nombre: l.descripcion,
    presentacion: l.presentacion || '',
    factor: elegida ? Number(elegida.factor) : base.factor,
    precioPropio: Boolean(elegida && elegida.precioVenta !== null && elegida.precioVenta !== undefined),
    cantidad: String(Number(l.cantidad)),
    precio: String(Number(l.precio)),
    descuento: Number(l.descuentoPorcentaje) > 0 ? String(Number(l.descuentoPorcentaje)) : '',
    tarifa: Number(l.impuestoPorcentaje || 0),
    impuesto: l.impuesto || '',
    medida: base.medida && l.medida ? medidaGuardada(base.medida, l.medida) : base.medida || null,
    materiales: l.medida ? materialesGuardados(l.medida.materiales) : [],
  }
}

function medidaGuardada(medida, guardada) {
  return {
    ...medida,
    ancho: guardada.ancho === null ? '' : String(Number(guardada.ancho)),
    alto: guardada.alto === null ? '' : String(Number(guardada.alto)),
    precioFijo: true,
  }
}

// El material usado vuelve en la unidad del producto
function materialesGuardados(materiales) {
  const lista = []
  for (const m of materiales) {
    if (m.origen === 'MATERIAL') {
      lista.push({ clave: siguienteClave++, item: m.item, nombre: m.nombre, unidad: '', unidadNombre: m.unidad, en: '', cantidad: String(Number(m.cantidad)) })
    }
  }
  return lista
}

export function nuevaClave() {
  return siguienteClave++
}

// Presentacion elegida o, con "en:", otra unidad para escribir la cantidad (25 cm de un producto en metros)
export function cambiarPresentacion(linea, codigo) {
  if (codigo.startsWith('en:')) {
    return { ...linea, presentacion: '', en: codigo.slice(3), precio: String(linea.precioBase), referencia: linea.precioBase, factor: 1, precioPropio: false }
  }
  const elegida = linea.presentaciones.find((p) => p.unidad === codigo)
  const precio = elegida ? elegida.precio : linea.precioBase
  const precioPropio = Boolean(elegida && elegida.precioVenta !== null && elegida.precioVenta !== undefined)
  return { ...linea, presentacion: codigo, en: '', precio: String(precio), referencia: precio, factor: elegida ? Number(elegida.factor) : 1, precioPropio }
}
