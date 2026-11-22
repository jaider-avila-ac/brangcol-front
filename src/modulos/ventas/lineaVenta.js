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
  return {
    clave: siguienteClave++,
    item: producto.codigo,
    nombre: producto.nombre,
    unidad: producto.unidadSimbolo,
    precioBase: Number(producto.precioVenta || 0),
    presentaciones,
    presentacion: '',
    cantidad: '1',
    precio: String(Number(producto.precioVenta || 0)),
    descuento: '',
    tarifa: Number(producto.tarifaImpuesto || 0),
  }
}

// Servicio o producto que no esta en el catalogo
export function lineaLibre() {
  return { clave: siguienteClave++, libre: true, nombre: '', cantidad: '1', precio: '', descuento: '', tarifa: 0, impuesto: '' }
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
  return {
    ...base,
    nombre: l.descripcion,
    presentacion: l.presentacion || '',
    cantidad: String(Number(l.cantidad)),
    precio: String(Number(l.precio)),
    descuento: Number(l.descuentoPorcentaje) > 0 ? String(Number(l.descuentoPorcentaje)) : '',
    tarifa: Number(l.impuestoPorcentaje || 0),
    impuesto: l.impuesto || '',
  }
}

export function cambiarPresentacion(linea, codigo) {
  const elegida = linea.presentaciones.find((p) => p.unidad === codigo)
  const precio = elegida ? elegida.precio : linea.precioBase
  return { ...linea, presentacion: codigo, precio: String(precio) }
}
