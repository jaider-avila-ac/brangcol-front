import CampoDinero from '../../components/ui/CampoDinero'
import Ayuda from '../../components/ui/Ayuda'
import { pesos } from '../../config/formato'

const CAMPO = 'border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

// Solo lo que se mide en largo o area se puede cobrar por medida (ancho x largo)
const MEDIBLES = ['LONGITUD', 'AREA']

function formas(nombreUnidad) {
  return [
    { valor: 'UNIDAD', texto: 'Por ' + nombreUnidad, ayuda: 'Un precio por cada ' + nombreUnidad },
    { valor: 'AREA', texto: 'Por medida', ayuda: 'Ancho x largo x valor del cm²' },
  ]
}

// Lo que cuesta el cm² segun la compra (costo promedio), al lado del valor de venta
function CostoCm2({ unidad, costoUnidad, anchoFijo, valor }) {
  if (costoUnidad === null || costoUnidad === undefined || Number(costoUnidad) <= 0) {
    return null
  }
  let costo = null
  let detalle = ''
  if (unidad === 'MTR' && anchoFijo > 0) {
    costo = Number(costoUnidad) / (anchoFijo * 100)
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
      Costo del cm²: <span className="font-semibold">$ {texto}</span> <span className="text-xs text-negro/55">({detalle})</span>
      {valor > 0 && <span className="block text-xs text-negro/55">Se vende a {(valor / costo).toLocaleString('es-CO', { maximumFractionDigits: 1 })} veces el costo</span>}
    </p>
  )
}

// Como se cobra: por su unidad (el precio va en children) o por medida si se mide en largo o area.
// Si se mide en unidades, empaques, peso, volumen o tiempo no se pregunta: solo va el precio.
export default function CamposCobro({ datos, onCambiar, unidad, unidadNombre, magnitud, costoUnidad, editable, children }) {
  const medible = MEDIBLES.includes(magnitud)
  function cambiar(cambios) {
    onCambiar({ ...datos, ...cambios })
  }

  return (
    <div className="flex flex-col gap-4">
      {medible && (
        <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
          <p className="flex items-center font-semibold">
            ¿Cómo se cobra? <Ayuda tema="cobroMedida" />
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {formas(unidadNombre).map((f) => (
              <button
                key={f.valor}
                type="button"
                disabled={!editable}
                onClick={() => cambiar({ formaCobro: f.valor })}
                className={'flex flex-col gap-1 border p-3 text-left ' + (datos.formaCobro === f.valor ? 'border-morado' : 'border-azul/10 hover:bg-azul/5')}
              >
                <span className="text-sm font-medium">{f.texto}</span>
                <span className="text-xs text-negro/55">{f.ayuda}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {medible && datos.formaCobro === 'AREA' && (
        <section className="flex flex-col gap-4 border border-azul/10 bg-blanco p-4">
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Valor del cm²
            <CampoDinero value={datos.valorCm2} onChange={(e) => cambiar({ valorCm2: e.target.value })} disabled={!editable} placeholder="Ej. 2" className={CAMPO} />
            <span className="text-xs font-normal text-negro/55">Se puede cambiar al cotizar</span>
          </label>
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Valor mínimo del cm² (opcional)
            <CampoDinero value={datos.valorCm2Minimo} onChange={(e) => cambiar({ valorCm2Minimo: e.target.value })} disabled={!editable} placeholder="Sin mínimo" className={CAMPO} />
            <span className="text-xs font-normal text-negro/55">Por debajo solo vende quien tiene permiso</span>
          </label>
          <CostoCm2 unidad={unidad} costoUnidad={costoUnidad} anchoFijo={Number(datos.anchoFijo)} valor={Number(datos.valorCm2)} />

          {unidad === 'MTR' ? (
            <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
              <span className="inline-flex items-center">
                Ancho fijo (cm) <Ayuda tema="anchoFijo" />
              </span>
              <input
                type="number"
                min="1"
                step="any"
                value={datos.anchoFijo}
                onChange={(e) => cambiar({ anchoFijo: e.target.value })}
                disabled={!editable}
                placeholder="Opcional. Ej. 120"
                className={CAMPO}
              />
              <span className="text-xs font-normal text-negro/55">Rollo, lámina o tela: se cobra todo el ancho y al vender se pide el largo.</span>
            </label>
          ) : (
            <p className="flex items-center text-xs text-negro/55">
              ¿Se cobra a un ancho fijo? El producto debe medirse en metros de largo. <Ayuda tema="anchoFijo" />
            </p>
          )}

          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={datos.usaFactores} onChange={(e) => cambiar({ usaFactores: e.target.checked })} disabled={!editable} className="accent-morado" />
              Usar factores de precio <Ayuda tema="factoresPrecio" />
            </label>
            {datos.usaFactores && (
              <label className="flex max-w-xs flex-col gap-1 pl-6 text-xs text-negro/55">
                <input value={datos.factoresPrecio} onChange={(e) => cambiar({ factoresPrecio: e.target.value })} disabled={!editable} placeholder="2, 3, 4" className={CAMPO} />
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
