import { useEffect } from 'react'
import { useWatch } from 'react-hook-form'
import { bodegasActivas, useBodegas } from '../inventario/useBodegas'

// "¿Ya tiene unidades?" al crear: se registra como inventario inicial (movimiento con documento)
export default function ExistenciaInicial({ register, control, setValue, unidadBase, catalogoUnidades, puedeCargar, puedeComprar }) {
  const bodegas = useBodegas()
  const [presentaciones, bodegaElegida, presentacion, origen] = useWatch({ control, name: ['unidades', 'inicial.bodega', 'inicial.presentacion', 'inicial.origen'] })
  const opcionesBodega = bodegasActivas(bodegas.data)

  useEffect(() => {
    const principal = (bodegas.data || []).find((b) => b.predeterminada)
    if (principal && !bodegaElegida) {
      setValue('inicial.bodega', principal.codigo)
    }
  }, [bodegas.data, bodegaElegida, setValue])

  useEffect(() => {
    if (!puedeCargar && origen !== 'COMPRA') {
      setValue('inicial.origen', 'COMPRA')
    }
  }, [puedeCargar, origen, setValue])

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
        <p className="text-xs text-suave">Si ya las tenía en la bodega, anote cuántas y lo que le costaron. Si las acaba de comprar, al guardar se abre la compra para anotar el proveedor, el costo y si fue de contado o a crédito. Si lo deja vacío queda en 0.</p>
      </div>
      <div className="flex">
        {[['TENIA', 'Ya las tenía', puedeCargar], ['COMPRA', 'Las compré', puedeComprar]].map(([valor, texto, permitido]) => (
          <button key={valor} type="button" disabled={!permitido} onClick={() => setValue('inicial.origen', valor)} className={'border px-4 py-2 text-sm disabled:text-suave ' + ((origen || 'TENIA') === valor ? 'border-marca bg-marca text-sobre-marca' : 'border-borde bg-superficie hover:bg-superficie-alt')}>
            {texto}
          </button>
        ))}
      </div>
      {origen === 'COMPRA' ? (
        <p className="text-sm text-suave">Al guardar el producto se abre la compra con este producto.</p>
      ) : (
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
      )}
    </section>
  )
}
