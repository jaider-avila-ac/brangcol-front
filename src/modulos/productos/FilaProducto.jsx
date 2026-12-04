import { pesos } from '../../config/formato'
import { CON_RECETA, nombreTipo } from './tipos'
import { porAcabarse, textoExistencia } from '../../config/existencias'

function textoLleva(p) {
  if (!CON_RECETA.includes(p.tipo)) {
    return null
  }
  if (p.cantidadComponentes > 0) {
    return <span>{p.componentes}</span>
  }
  if (p.tipo === 'SERVICIO') {
    return <span className="text-tinta/55">No gasta insumos</span>
  }
  return <span className="font-semibold text-acento">Falta indicar lo que {p.tipo === 'FABRICADO' ? 'gasta' : 'lleva'}</span>
}

export default function FilaProducto({ producto: p, veExistencias, onAbrir }) {
  const acabandose = porAcabarse(p.existencia, p.minimo)
  const lleva = textoLleva(p)

  return (
    <tr onClick={onAbrir} className={'cursor-pointer ' + (p.activo ? '' : 'text-tinta/55')}>
      <td>
        <p className="font-medium">{p.nombre}</p>
        <p className="text-xs text-tinta/55">
          {nombreTipo(p.tipo)} · {p.sku}
          {!p.activo && ' · inactivo'}
        </p>
        {lleva && <p className="mt-0.5 text-xs lg:hidden">{lleva}</p>}
      </td>
      <td className="hidden max-w-md lg:table-cell">{lleva || <span className="text-tinta/55">—</span>}</td>
      {veExistencias && (
        <td className={'px-3 py-2 text-right whitespace-nowrap ' + (acabandose ? 'font-semibold text-acento' : '')}>
          {p.existencia === null ? (
            <span className="text-xs text-tinta/55">{p.tipo === 'SIMPLE' ? 'No controla' : '—'}</span>
          ) : (
            <>
              {acabandose && <i className="bi bi-exclamation-circle mr-1" />}
              {textoExistencia(p.existencia, p.unidad, p.permiteFraccion)}
            </>
          )}
        </td>
      )}
      <td className="hidden text-right whitespace-nowrap sm:table-cell">{p.tipo === 'INSUMO' ? '—' : pesos(p.precioConImpuesto) + ' / ' + p.unidad}</td>
    </tr>
  )
}
