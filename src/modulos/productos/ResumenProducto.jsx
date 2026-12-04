import { cantidad, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { CON_RECETA, RECETA_OBLIGATORIA, nombreTipo } from './tipos'
import { textoExistencia } from '../../config/existencias'

const NO_APLICA = { texto: 'No aplica', suave: true }
const VACIO = { texto: '—', suave: true }
const FORMAS = { AREA: 'Por medida (ancho x largo)' }

const valor = (texto) => ({ texto })
const siNo = (si) => valor(si ? 'Sí' : 'No')

function filasCobro(producto, impuestos, medida) {
  if (!producto.seVende) {
    return [
      ['Cómo se cobra', NO_APLICA],
      ['Precio', NO_APLICA],
      ['Precio mínimo', NO_APLICA],
      ['Impuesto', NO_APLICA],
      ['Valor del cm²', NO_APLICA],
      ['Ancho fijo', NO_APLICA],
    ]
  }
  const impuesto = impuestos.find((i) => i.codigo === producto.impuesto)
  const tarifa = Number(producto.tarifaImpuesto || 0)
  const precio = Number(producto.precioVenta)
  const area = producto.formaCobro === 'AREA'
  const m = medida || { valorCm2: null, anchoFijo: null, factoresPrecio: [] }
  let filaPrecio = NO_APLICA
  if (producto.formaCobro === 'UNIDAD') {
    filaPrecio =
      precio > 0 ? valor(pesos(precio) + ' sin impuesto · ' + pesos(precio * (1 + tarifa / 100)) + ' al cliente') : { texto: 'Sin precio, se escribe al vender', suave: true, seccion: 'cobro' }
  }
  return [
    ['Cómo se cobra', valor(producto.formaCobro === 'AREA' ? FORMAS.AREA : 'Por ' + producto.unidadSimbolo)],
    ['Precio', filaPrecio],
    ['Precio mínimo', minimoTexto(producto, m)],
    ['Impuesto', valor(impuesto ? impuesto.nombre : 'Sin impuesto')],
    [
      'Valor del cm²',
      area
        ? Number(m.valorCm2) > 0
          ? valor(pesos(m.valorCm2) + (m.factoresPrecio.length > 0 ? ' · factores ' + m.factoresPrecio.map((x) => 'x' + Number(x)).join(' ') : ''))
          : { texto: 'Falta', falta: true, seccion: 'cobro' }
        : NO_APLICA,
    ],
    ['Ancho fijo', area ? valor(m.anchoFijo ? cantidad(m.anchoFijo) + ' cm' : 'No') : NO_APLICA],
  ]
}

function filasInventario(producto, avance) {
  const fisico = producto.tipo !== 'SERVICIO' && producto.tipo !== 'COMPUESTO'
  let bodega = NO_APLICA
  if (producto.manejaInventario && avance.existencias !== null) {
    bodega = avance.existencias > 0 ? valor(textoExistencia(avance.existencias, producto.unidadSimbolo, producto.permiteFraccion)) : { texto: 'Sin unidades', falta: true, seccion: 'bodega' }
  }
  const presentaciones = producto.unidades.map((u) => '1 ' + u.unidadNombre.toLowerCase() + ' = ' + cantidad(u.factor) + ' ' + producto.unidadSimbolo)
  const proveedores = (avance.proveedores || []).map((p) => p.nombre)
  return [
    ['Hay', bodega],
    ['Presentaciones', fisico ? (presentaciones.length > 0 ? valor(presentaciones.join(' · ')) : { ...VACIO, seccion: 'presentaciones' }) : NO_APLICA],
    ['Proveedores', fisico ? (proveedores.length > 0 ? valor(proveedores.join(', ')) : { ...VACIO, seccion: 'proveedores' }) : NO_APLICA],
  ]
}

function filaReceta(producto, receta) {
  if (!CON_RECETA.includes(producto.tipo)) {
    return NO_APLICA
  }
  const componentes = receta ? receta.componentes : []
  if (componentes.length === 0) {
    return RECETA_OBLIGATORIA.includes(producto.tipo) ? { texto: 'Falta', falta: true, seccion: 'receta' } : { ...VACIO, seccion: 'receta' }
  }
  return valor(componentes.map((c) => c.nombre + ': ' + cantidad(c.cantidad) + ' ' + (c.unidad || '')).join(' · '))
}

// Precio minimo opcional: por unidad o, si se cobra por medida, el valor minimo del cm2
function minimoTexto(producto, m) {
  if (producto.formaCobro === 'AREA') {
    return m.valorCm2Minimo ? valor(pesos(m.valorCm2Minimo) + ' el cm²') : { ...VACIO, seccion: 'cobro' }
  }
  return producto.precioMinimo !== null && producto.precioMinimo !== undefined ? valor(pesos(producto.precioMinimo) + ' sin impuesto') : { ...VACIO, seccion: 'cobro' }
}

// Ficha con el mismo formato para todo producto: lo que no aplica lo dice y lo que falta se puede completar
export default function ResumenProducto({ producto, impuestos, avance, onCompletar }) {
  const { data: sesion } = useSesion()
  const promedio = Number(producto.costoPromedio || 0)
  const precio = Number(producto.precioVenta || 0)

  const grupos = [
    {
      titulo: 'Datos básicos',
      icono: 'ph-identification-card',
      filas: [
        ['Nombre', valor(producto.nombre)],
        ['Código interno', valor(producto.sku)],
        ['Tipo', valor(nombreTipo(producto.tipo))],
        ['Se mide en', valor(producto.unidadSimbolo + (producto.permiteFraccion ? ' · con decimales' : ''))],
        ['Se vende', siNo(producto.seVende)],
        ['Lleva existencias', siNo(producto.manejaInventario)],
        ['Estado', valor(producto.activo ? 'Activo' : 'Inactivo')],
      ],
    },
    { titulo: 'Cómo se cobra', icono: 'ph-tag', filas: filasCobro(producto, impuestos, avance.medida) },
  ]
  if (tienePermiso(sesion, 'ventas:costo:ver')) {
    grupos.push({
      titulo: 'Costo',
      icono: 'ph-receipt',
      filas: [
        ['Costo promedio', promedio > 0 ? valor(pesos(promedio) + ' por ' + producto.unidadSimbolo) : VACIO],
        ['Último costo', producto.ultimoCosto > 0 ? valor(pesos(producto.ultimoCosto)) : VACIO],
        ['Margen', precio > 0 && promedio > 0 ? valor((((precio - promedio) / precio) * 100).toFixed(1).replace('.', ',') + ' %') : VACIO],
      ],
    })
  }
  grupos.push({ titulo: 'Inventario y compras', icono: 'ph-warehouse', filas: filasInventario(producto, avance) })
  grupos.push({ titulo: 'Lo que lleva', icono: 'ph-tree-structure', filas: [['Productos', filaReceta(producto, avance.receta)]] })
  grupos.push({
    titulo: 'Otros datos',
    icono: 'ph-list-dashes',
    filas: [
      ['Categoría', producto.categoria ? valor(producto.categoria.nombre) : { ...VACIO, seccion: 'clasificacion' }],
      ['Marca', producto.marca ? valor(producto.marca.nombre) : { ...VACIO, seccion: 'clasificacion' }],
      ['Códigos de barras', producto.codigosBarras.length > 0 ? valor(producto.codigosBarras.join(', ')) : { ...VACIO, seccion: 'barras' }],
      ['Descripción', producto.descripcion ? valor(producto.descripcion) : { ...VACIO, seccion: 'clasificacion' }],
    ],
  })

  return (
    <section className="flex flex-col gap-3">
      <p className="text-xs tracking-wider text-tinta/55 uppercase">Ficha del producto</p>
      <div className="grid grid-cols-1 gap-px border border-tinta/10 bg-tinta/10 md:grid-cols-2">
        {grupos.map((g) => (
          <div key={g.titulo} className="flex flex-col gap-3 bg-lienzo p-5">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <i className={'ph-light text-lg text-acento ' + g.icono} /> {g.titulo}
            </p>
            <dl className="flex flex-col text-sm">
              {g.filas.map(([etiqueta, v]) => (
                <div key={etiqueta} className="flex items-baseline justify-between gap-4 border-b border-dashed border-tinta/10 py-1.5 last:border-b-0">
                  <dt className="shrink-0 text-tinta/55">{etiqueta}</dt>
                  <dd className="min-w-0 text-right">
                    <span className={v.falta ? 'font-medium text-acento' : v.suave ? 'text-tinta/55' : ''}>{v.texto}</span>
                    {v.seccion && (
                      <button type="button" onClick={() => onCompletar(v.seccion)} className="ml-2 text-xs text-acento hover:underline">
                        {v.falta ? 'Completar' : 'Agregar'}
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
        {grupos.length % 2 === 1 && <div className="hidden bg-lienzo md:block" />}
      </div>
    </section>
  )
}
