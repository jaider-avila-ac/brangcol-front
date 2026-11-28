import SelectorBodega from '../inventario/SelectorBodega'
import { FORMA_PAGO } from './textos'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

// Factura del proveedor, fecha, bodega donde entra y si es de contado o a credito
export default function DatosCompra({ datos, onCambiar, conProductos }) {
  const cambiar = (campo, valor) => onCambiar({ ...datos, [campo]: valor })

  return (
    <div className="flex flex-col gap-3">
      <div className="flex">
        {Object.keys(FORMA_PAGO).map((forma) => (
          <button key={forma} type="button" onClick={() => cambiar('formaPago', forma)} className={'border px-4 py-2 text-sm ' + (datos.formaPago === forma ? 'border-marca bg-marca text-sobre-marca' : 'border-borde bg-superficie hover:bg-superficie-alt')}>
            {FORMA_PAGO[forma]}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Factura del proveedor
          <input value={datos.factura} onChange={(e) => cambiar('factura', e.target.value)} maxLength={30} placeholder="Ej. FE-1234" className={CLASE} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Fecha
          <input type="date" value={datos.fecha} onChange={(e) => cambiar('fecha', e.target.value)} className={CLASE} />
        </label>
        {datos.formaPago === 'CREDITO' && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Vence
            <input type="date" value={datos.vencimiento} min={datos.fecha} onChange={(e) => cambiar('vencimiento', e.target.value)} className={CLASE} />
            <span className="text-xs font-normal text-suave">Vacío: según el plazo del proveedor</span>
          </label>
        )}
        {conProductos && <SelectorBodega id="bodega-compra" etiqueta="Bodega donde llega" valor={datos.bodega} onCambiar={(b) => cambiar('bodega', b)} />}
      </div>
    </div>
  )
}
