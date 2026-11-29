import { pesos } from '../../config/formato'
import { productosApi } from '../productos/api'
import { comprasApi } from './api'

let siguienteClave = 1

// Arma la linea con el costo sugerido: el ultimo que cobro este proveedor, si no el ultimo costo del producto
export async function nuevaLinea(consultas, codigo, proveedor) {
  const [producto, costo] = await Promise.all([
    consultas.fetchQuery({ queryKey: ['producto', codigo], queryFn: () => productosApi.obtener(codigo), staleTime: 60 * 1000 }),
    comprasApi.costo(codigo, proveedor ? proveedor.codigo : null),
  ])
  const presentaciones = (producto.unidades || []).filter((u) => u.paraCompra !== false)
  const inicial = presentaciones[0]
  const factor = inicial ? Number(inicial.factor) : 1
  const sugeridoBase = Number(costo.costoProveedor || costo.ultimoCosto || costo.costoPromedio || 0)
  let ayuda = 'Sin compras anteriores'
  if (costo.costoProveedor) {
    ayuda = 'Este proveedor le cobró ' + pesos(costo.costoProveedor) + ' por ' + producto.unidadSimbolo
  } else if (Number(costo.ultimoCosto) > 0) {
    ayuda = 'Último costo: ' + pesos(costo.ultimoCosto) + ' por ' + producto.unidadSimbolo
  }
  return {
    clave: siguienteClave++,
    item: producto.codigo,
    nombre: producto.nombre,
    unidad: producto.unidadSimbolo,
    presentaciones: producto.unidades || [],
    presentacion: inicial ? inicial.unidad : '',
    factor,
    variable: Boolean(inicial && inicial.contenidoVariable),
    contenido: inicial && inicial.contenidoVariable ? String(factor) : '',
    cantidad: '',
    costo: sugeridoBase > 0 ? String(Math.round(sugeridoBase * factor * 100) / 100) : '',
    costoSugeridoBase: sugeridoBase,
    tarifa: Number(producto.tarifaImpuesto || 0),
    precioVenta: Number(producto.precioVenta || 0),
    costoAnterior: Number(costo.costoPromedio || 0),
    precioNuevo: '',
    ayudaCosto: ayuda,
  }
}

// Linea pendiente de una orden de compra con los datos del producto (precio de venta, costo y factor).
// La presentacion queda la de la orden.
export async function lineaDeOrden(consultas, l, proveedor) {
  const base = await nuevaLinea(consultas, l.item, proveedor)
  const elegida = base.presentaciones.find((p) => p.unidad === l.presentacion)
  const pendiente = Number(l.cantidad) - Number(l.comprada)
  return {
    ...base,
    ordenLinea: l.orden,
    nombre: l.descripcion,
    unidadOrden: elegida ? elegida.unidadNombre.toLowerCase() : base.unidad,
    presentaciones: [],
    presentacion: l.presentacion || '',
    factor: elegida ? Number(elegida.factor) : 1,
    variable: Boolean(elegida && elegida.contenidoVariable),
    contenido: elegida && elegida.contenidoVariable ? String(Number(elegida.factor)) : '',
    cantidad: String(pendiente),
    maximo: pendiente,
    costo: String(Number(l.costo)),
    ayudaCosto: 'De la orden de compra',
  }
}
