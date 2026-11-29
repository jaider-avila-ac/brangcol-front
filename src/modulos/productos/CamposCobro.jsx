import Ayuda from '../../components/ui/Ayuda'
import { pesos } from '../../config/formato'

const CAMPO = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'

const FORMAS = [
  { valor: 'UNIDAD', texto: 'Por unidad', ayuda: 'Precio fijo por unidad' },
  { valor: 'AREA', texto: 'Por cm²', ayuda: 'Ancho x largo' },
]

// Lo que cuesta el cm² segun la compra (costo promedio), al lado del valor de venta
function CostoCm2({ unidad, costoUnidad, anchoRollo, valor }) {
  if (costoUnidad === null || costoUnidad === undefined || Number(costoUnidad) <= 0) {
    return null
  }
  let costo = null
  let detalle = ''
  if (unidad === 'MTR' && anchoRollo > 0) {
    costo = Number(costoUnidad) / (anchoRollo * 100)
    detalle = 'metro a ' + pesos(costoUnidad)
  } else if (unidad === 'MTK') {
    costo = Number(costoUnidad) / 10000
    detalle = 'm² a ' + pesos(costoUnidad)
  }
  if (costo === null) {
    return null
  }
  const texto = costo.toLocaleString('es-CO', { maximumFractionDigits: 3 })
  return (
    <p className="text-sm">
      Costo del cm²: <span className="font-semibold">$ {texto}</span> <span className="text-xs text-suave">({detalle})</span>
      {valor > 0 && <span className="block text-xs text-suave">Se vende a {(valor / costo).toLocaleString('es-CO', { maximumFractionDigits: 1 })} veces el costo</span>}
    </p>
  )
}

// Como se cobra: por unidad (el precio va en children) o por cm².
// Lo usan el producto nuevo (paso 2) y la pestaña Cobro por medida.
export default function CamposCobro({ datos, onCambiar, unidad, costoUnidad, editable, children }) {
  function cambiar(cambios) {
    onCambiar({ ...datos, ...cambios })
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
        <p className="flex items-center font-semibold">
          ¿Cómo se cobra? <Ayuda tema="cobroMedida" />
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {FORMAS.map((f) => (
            <button
              key={f.valor}
              type="button"
              disabled={!editable}
              onClick={() => cambiar({ formaCobro: f.valor })}
              className={'flex flex-col gap-1 border p-3 text-left ' + (datos.formaCobro === f.valor ? 'border-marca' : 'border-borde hover:bg-superficie-alt')}
            >
              <span className="text-sm font-medium">{f.texto}</span>
              <span className="text-xs text-suave">{f.ayuda}</span>
            </button>
          ))}
        </div>
      </section>

      {datos.formaCobro === 'AREA' && (
        <section className="flex flex-col gap-4 border border-borde bg-superficie p-4">
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Valor del cm²
            <input type="number" min="0" step="any" value={datos.valorCm2} onChange={(e) => cambiar({ valorCm2: e.target.value })} disabled={!editable} placeholder="Ej. 2" className={CAMPO} />
            <span className="text-xs font-normal text-suave">Se puede cambiar al cotizar</span>
          </label>
          <CostoCm2 unidad={unidad} costoUnidad={costoUnidad} anchoRollo={datos.enRollo ? Number(datos.anchoRollo) : 0} valor={Number(datos.valorCm2)} />

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={datos.enRollo} onChange={(e) => cambiar({ enRollo: e.target.checked })} disabled={!editable} className="accent-marca" />
              Es un rollo <Ayuda tema="rollo" />
            </label>
            {datos.enRollo && (
              <div className="flex flex-col gap-1 pl-6">
                <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
                  Ancho (cm)
                  <input
                    type="number"
                    min="1"
                    step="any"
                    value={datos.anchoRollo}
                    onChange={(e) => cambiar({ anchoRollo: e.target.value })}
                    disabled={!editable}
                    placeholder="Ej. 120"
                    className={CAMPO}
                  />
                </label>
                <p className="text-xs text-suave">Se cobra todo el ancho. Al vender se pide el largo.</p>
                {unidad !== 'MTR' && <p className="text-xs text-marca">Para un rollo, "Se mide en" debe ser metro</p>}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={datos.usaMultiplicadores} onChange={(e) => cambiar({ usaMultiplicadores: e.target.checked })} disabled={!editable} className="accent-marca" />
              Usar factores de precio <Ayuda tema="multiplicadores" />
            </label>
            {datos.usaMultiplicadores && (
              <label className="flex max-w-xs flex-col gap-1 pl-6 text-xs text-suave">
                <input value={datos.multiplicadores} onChange={(e) => cambiar({ multiplicadores: e.target.value })} disabled={!editable} placeholder="2, 3, 4" className={CAMPO} />
                Separados por coma. Al cotizar se ofrece la base por cada uno.
              </label>
            )}
          </div>
        </section>
      )}

      {children}
    </div>
  )
}
