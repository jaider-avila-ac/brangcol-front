import { useEffect } from 'react'
import { useWatch } from 'react-hook-form'
import { bodegasActivas, useBodegas } from '../inventario/useBodegas'

// "¿Ya tiene unidades?" al crear: se registra como inventario inicial (movimiento con documento)
export default function ExistenciaInicial({ register, control, setValue, unidadBase, catalogoUnidades }) {
  const bodegas = useBodegas()
  const [presentaciones, bodegaElegida, presentacion] = useWatch({ control, name: ['unidades', 'inicial.bodega', 'inicial.presentacion'] })
  const opcionesBodega = bodegasActivas(bodegas.data)

  useEffect(() => {
    const principal = (bodegas.data || []).find((b) => b.predeterminada)
    if (principal && !bodegaElegida) {
      setValue('inicial.bodega', principal.codigo)
    }
  }, [bodegas.data, bodegaElegida, setValue])

  const base = (catalogoUnidades || []).find((u) => u.codigo === unidadBase)
  const opcionesUnidad = [{ valor: '', texto: base ? base.nombre.toLowerCase() : 'unidad base' }]
  for (const p of presentaciones || []) {
    const unidad = (catalogoUnidades || []).find((u) => u.codigo === p.unidad)
    if (unidad && p.unidad !== unidadBase && Number(p.factor) > 0) {
      opcionesUnidad.push({ valor: p.unidad, texto: unidad.nombre.toLowerCase() + ' (' + Number(p.factor) + ' ' + (base ? base.simbolo : '') + ')' })
    }
  }
  const nombreUnidad = opcionesUnidad.find((o) => o.valor === (presentacion || '')) || opcionesUnidad[0]
  const clase = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div>
        <p className="font-semibold">¿Ya tiene unidades?</p>
        <p className="text-xs text-suave">Si ya tiene este producto en la bodega, anote cuántas y lo que le costaron. Si lo deja vacío queda en 0 y recibe unidades después con una compra o una entrada.</p>
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="inicial-bodega" className="text-sm font-medium">
            Bodega
          </label>
          <select id="inicial-bodega" {...register('inicial.bodega')} className={clase}>
            {opcionesBodega.map((b) => (
              <option key={b.valor} value={b.valor}>
                {b.texto}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="inicial-cantidad" className="text-sm font-medium">
            Cantidad
          </label>
          <input id="inicial-cantidad" type="number" min="0" step="any" placeholder="0" {...register('inicial.cantidad')} className={clase} />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="inicial-presentacion" className="text-sm font-medium">
            En
          </label>
          <select id="inicial-presentacion" {...register('inicial.presentacion')} className={clase}>
            {opcionesUnidad.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.texto}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="inicial-costo" className="text-sm font-medium">
            Costo por {nombreUnidad.texto.split(' (')[0]}
          </label>
          <input id="inicial-costo" type="number" min="0" step="any" placeholder="Opcional" {...register('inicial.costo')} className={clase} />
        </div>
      </div>
    </section>
  )
}
