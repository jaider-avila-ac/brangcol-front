import { cantidad, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { CON_RECETA, RECETA_OBLIGATORIA, nombreTipo } from './tipos'

const NO_APLICA = { texto: 'No aplica', suave: true }
const VACIO = { texto: '—', suave: true }
const FORMAS = { UNIDAD: 'Por unidad', AREA: 'Por cm²', MEDIDA_FIJA: 'Por tamaño' }

const valor = (texto) => ({ texto })
const siNo = (si) => valor(si ? 'Sí' : 'No')

function filasCobro(producto, impuestos, medida) {
  if (!producto.seVende) {
    return [['Cómo se cobra', NO_APLICA], ['Precio', NO_APLICA], ['Impuesto', NO_APLICA], ['Valor del cm²', NO_APLICA], ['Rollo', NO_APLICA], ['Tamaños', NO_APLICA]]
  }
  const impuesto = impuestos.find((i) => i.codigo === producto.impuesto)
  const tarifa = Number(producto.tarifaImpuesto || 0)
  const precio = Number(producto.precioVenta)
  const area = producto.formaCobro === 'AREA'
  const fija = producto.formaCobro === 'MEDIDA_FIJA'
  const m = medida || { valorCm2: null, anchoRollo: null, usaMultiplicadores: false, medidasFijas: [] }
  let filaPrecio = NO_APLICA
  if (producto.formaCobro === 'UNIDAD') {
    filaPrecio = precio > 0 ? valor(pesos(precio) + ' sin impuesto · ' + pesos(precio * (1 + tarifa / 100)) + ' al cliente') : { texto: 'Falta', falta: true, seccion: 'cobro' }
  }
  return [
    ['Cómo se cobra', valor(FORMAS[producto.formaCobro] || 'Por unidad')],
    ['Precio', filaPrecio],
    ['Impuesto', valor(impuesto ? impuesto.nombre : 'Sin impuesto')],
    ['Valor del cm²', area ? (Number(m.valorCm2) > 0 ? valor(pesos(m.valorCm2) + (m.usaMultiplicadores ? ' · con multiplicadores' : '')) : { texto: 'Falta', falta: true, seccion: 'cobro' }) : NO_APLICA],
    ['Rollo', area ? valor(m.anchoRollo ? 'Ancho ' + cantidad(m.anchoRollo) + ' cm' : 'No') : NO_APLICA],
    ['Tamaños', fija ? (m.medidasFijas.length > 0 ? valor(m.medidasFijas.map((f) => cantidad(f.ancho) + ' x ' + cantidad(f.alto) + ' cm: ' + pesos(f.precio)).join(' · ')) : { texto: 'Falta', falta: true, seccion: 'cobro' }) : NO_APLICA],
  ]
}

function filasInventario(producto, avance) {
  const fisico = producto.tipo !== 'SERVICIO' && producto.tipo !== 'COMPUESTO'
  let bodega = NO_APLICA
  if (producto.manejaInventario && avance.existencias !== null) {
    bodega = avance.existencias > 0 ? valor(cantidad(avance.existencias) + ' ' + producto.unidadSimbolo) : { texto: 'Sin unidades', falta: true, seccion: 'bodega' }
  }
  const presentaciones = producto.unidades.map((u) => '1 ' + u.unidadNombre.toLowerCase() + ' = ' + cantidad(u.factor) + ' ' + producto.unidadSimbolo)
  const proveedores = (avance.proveedores || []).map((p) => p.nombre)
  return [
    ['Unidades en bodega', bodega],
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

// Ficha con el mismo formato para todo producto: lo que no aplica lo dice y lo que falta se puede completar
export default function ResumenProducto({ producto, impuestos, avance, onCompletar }) {
  const { data: sesion } = useSesion()
  const pendientes = avance.secciones.filter((s) => s.completo === false && !s.opcional)
  const opcionales = avance.secciones.filter((s) => s.completo === false && s.opcional)
  const promedio = Number(producto.costoPromedio || 0)
  const precio = Number(producto.precioVenta || 0)

  const grupos = [
    {
      titulo: 'Datos básicos',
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
    { titulo: 'Cómo se cobra', filas: filasCobro(producto, impuestos, avance.medida) },
  ]
  if (tienePermiso(sesion, 'ventas:costo:ver')) {
    grupos.push({
      titulo: 'Costo',
      filas: [
        ['Costo promedio', promedio > 0 ? valor(pesos(promedio) + ' por ' + producto.unidadSimbolo) : VACIO],
        ['Último costo', producto.ultimoCosto > 0 ? valor(pesos(producto.ultimoCosto)) : VACIO],
        ['Margen', precio > 0 && promedio > 0 ? valor((((precio - promedio) / precio) * 100).toFixed(1).replace('.', ',') + ' %') : VACIO],
      ],
    })
  }
  grupos.push({ titulo: 'Inventario y compras', filas: filasInventario(producto, avance) })
  grupos.push({ titulo: 'Lo que lleva', filas: [['Productos', filaReceta(producto, avance.receta)]] })
  grupos.push({
    titulo: 'Otros datos',
    filas: [
      ['Categoría', producto.categoria ? valor(producto.categoria.nombre) : { ...VACIO, seccion: 'clasificacion' }],
      ['Marca', producto.marca ? valor(producto.marca.nombre) : { ...VACIO, seccion: 'clasificacion' }],
      ['Códigos de barras', producto.codigosBarras.length > 0 ? valor(producto.codigosBarras.join(', ')) : { ...VACIO, seccion: 'barras' }],
      ['Descripción', producto.descripcion ? valor(producto.descripcion) : { ...VACIO, seccion: 'clasificacion' }],
    ],
  })

  return (
    <div className="mt-2 flex flex-col gap-3">
      <Estado producto={producto} pendientes={pendientes} opcionales={opcionales} onCompletar={onCompletar} />
      <div className="border border-borde bg-superficie">
        {grupos.map((g) => (
          <section key={g.titulo} className="border-b border-borde px-4 py-3 last:border-b-0">
            <p className="mb-2 text-sm font-semibold">{g.titulo}</p>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm md:grid-cols-2">
              {g.filas.map(([etiqueta, v]) => (
                <div key={etiqueta} className="flex gap-3">
                  <dt className="w-40 shrink-0 text-suave">{etiqueta}</dt>
                  <dd className="min-w-0">
                    <span className={v.falta ? 'font-medium text-marca' : v.suave ? 'text-suave' : ''}>{v.texto}</span>
                    {v.seccion && (
                      <button type="button" onClick={() => onCompletar(v.seccion)} className="ml-2 text-xs text-marca hover:underline">
                        {v.falta ? 'Completar' : 'Agregar'}
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  )
}

// Arriba de la ficha: si ya se puede usar o que falta y que pasa mientras tanto
function Estado({ producto, pendientes, opcionales, onCompletar }) {
  const uso = producto.seVende ? 'vender' : 'usar'
  return (
    <section className={'flex flex-col gap-2 border-l-4 bg-superficie p-3 text-sm ' + (pendientes.length === 0 ? 'border-marca' : 'border-suave')}>
      {pendientes.length === 0 ? (
        <p className="font-medium">
          <i className="bi bi-check-circle-fill text-marca" /> Listo para {uso}
        </p>
      ) : (
        <>
          <p className="font-medium">Falta para {uso}:</p>
          <ul className="flex flex-col gap-1">
            {pendientes.map((s) => (
              <li key={s.id}>
                <span className="font-medium">{s.texto}</span>
                <span className="text-suave"> · mientras falte: {s.efecto}</span>
                <button type="button" onClick={() => onCompletar(s.id)} className="ml-2 text-xs text-marca hover:underline">
                  Completar
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {opcionales.length > 0 && <p className="text-xs text-suave">Opcional sin llenar: {opcionales.map((s) => s.texto.toLowerCase()).join(', ')}. No afecta la venta.</p>}
    </section>
  )
}
