import { useQuery } from '@tanstack/react-query'
import { pesos } from '../../config/formato'
import { tienePermiso } from '../auth/useSesion'
import { inventarioApi } from '../inventario/api'
import { productosApi } from './api'
import { tituloReceta } from './receta'
import { CON_RECETA, RECETA_OBLIGATORIA, nombreTipo } from './tipos'

function cobroCompleto(producto, medida) {
  if (producto.formaCobro === 'AREA') {
    return Boolean(medida && Number(medida.valorCm2) > 0)
  }
  if (producto.formaCobro === 'MEDIDA_FIJA') {
    return Boolean(medida && medida.medidasFijas.length > 0)
  }
  return Number(producto.precioVenta) > 0
}

function detalleCobro(producto) {
  if (producto.formaCobro === 'AREA') {
    return 'Por cm²'
  }
  if (producto.formaCobro === 'MEDIDA_FIJA') {
    return 'Por tamaño'
  }
  return Number(producto.precioVenta) > 0 ? pesos(producto.precioVenta) + ' sin IVA' : 'Sin precio'
}

// Las partes de la ficha y si ya estan completas (completo null = solo consulta, sin check).
// efecto: lo que pasa mientras falte; las opcionales no afectan la venta.
export function useAvanceProducto(producto, sesion) {
  const fisico = producto.tipo !== 'SERVICIO' && producto.tipo !== 'COMPUESTO'
  const conReceta = CON_RECETA.includes(producto.tipo)
  const verBodega = producto.manejaInventario && tienePermiso(sesion, 'inventario:existencia:consultar')
  const medida = useQuery({ queryKey: ['medida', producto.codigo], queryFn: () => productosApi.medida(producto.codigo), enabled: producto.seVende && producto.formaCobro !== 'UNIDAD' })
  const receta = useQuery({ queryKey: ['receta', producto.codigo], queryFn: () => productosApi.receta(producto.codigo), enabled: conReceta })
  const proveedores = useQuery({ queryKey: ['producto', producto.codigo, 'proveedores'], queryFn: () => productosApi.proveedores(producto.codigo), enabled: fisico })
  const existencias = useQuery({ queryKey: ['existencias', 'bodegas', producto.codigo], queryFn: () => inventarioApi.porBodega(producto.codigo), enabled: verBodega })

  let total = 0
  for (const e of existencias.data || []) {
    total += Number(e.cantidad)
  }

  const secciones = [{ id: 'datos', texto: 'Datos básicos', icono: 'bi-pencil', completo: true, detalle: nombreTipo(producto.tipo) + ' · se mide en ' + producto.unidadSimbolo }]
  if (producto.seVende) {
    secciones.push({ id: 'cobro', texto: 'Cómo se cobra', icono: 'bi-tag', completo: cobroCompleto(producto, medida.data), detalle: detalleCobro(producto), efecto: 'Al vender se escribe el precio a mano' })
  }
  if (conReceta) {
    const cuantos = receta.data ? receta.data.componentes.length : 0
    secciones.push({ id: 'receta', texto: tituloReceta(producto.tipo), icono: 'bi-diagram-3', completo: cuantos > 0, opcional: !RECETA_OBLIGATORIA.includes(producto.tipo), detalle: cuantos > 0 ? cuantos + ' productos' : RECETA_OBLIGATORIA.includes(producto.tipo) ? 'Falta' : 'Material que gasta', efecto: producto.tipo === 'FABRICADO' ? 'No se puede producir' : 'No se deja vender' })
  }
  if (fisico) {
    const cuantas = producto.unidades.length
    secciones.push({ id: 'presentaciones', texto: 'Presentaciones', icono: 'bi-box', completo: cuantas > 0, opcional: true, detalle: cuantas > 0 ? producto.unidades.map((u) => u.unidadNombre.toLowerCase()).join(', ') : 'Caja, rollo, bulto...' })
  }
  if (verBodega) {
    secciones.push({ id: 'bodega', texto: 'Unidades en bodega', icono: 'bi-boxes', completo: total > 0, detalle: total.toLocaleString('es-CO') + ' ' + producto.unidadSimbolo, efecto: producto.seVende ? 'No se deja vender hasta que entren unidades' : 'No se puede gastar hasta que entren unidades' })
  }
  if (fisico) {
    const cuantos = proveedores.data ? proveedores.data.length : 0
    secciones.push({ id: 'proveedores', texto: 'Proveedores', icono: 'bi-truck', completo: cuantos > 0, opcional: true, detalle: cuantos > 0 ? cuantos + ' proveedor' + (cuantos > 1 ? 'es' : '') : 'A quién se le compra' })
  }
  const clasificado = [producto.categoria, producto.marca].filter(Boolean).map((r) => r.nombre)
  secciones.push({ id: 'clasificacion', texto: 'Categoría y marca', icono: 'bi-tags', completo: clasificado.length > 0, opcional: true, detalle: clasificado.length > 0 ? clasificado.join(' · ') : 'Para agrupar y buscar' })
  const barras = producto.codigosBarras.length
  secciones.push({ id: 'barras', texto: 'Códigos de barras', icono: 'bi-upc-scan', completo: barras > 0, opcional: true, detalle: barras > 0 ? producto.codigosBarras.join(', ') : 'Para vender con lector' })
  if (fisico && tienePermiso(sesion, 'compras:compra:consultar')) {
    secciones.push({ id: 'compras', texto: 'Compras', icono: 'bi-cart3', completo: null, detalle: 'Historial' })
  }
  return { secciones, medida: medida.data, receta: receta.data, proveedores: proveedores.data, existencias: verBodega ? total : null }
}
