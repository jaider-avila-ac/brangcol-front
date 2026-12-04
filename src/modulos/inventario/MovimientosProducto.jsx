import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { cantidad, fechaHora, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { inventarioApi } from './api'
import ExistenciasPorBodega from './ExistenciasPorBodega'
import Minimo from './Minimo'
import { useBodegas } from './useBodegas'
import { CAMPO } from '../../components/ui/estilosCampo'
import { hoy } from '../../config/fechas'

// Historia de un producto: cada entrada y salida con el saldo que quedo
export default function MovimientosProducto({ item, unidad }) {
  const { data: sesion } = useSesion()
  const bodegas = useBodegas()
  const [bodega, setBodega] = useState('')
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState(hoy())
  const [pagina, setPagina] = useState(0)
  const filtro = { bodega, desde, hasta, pagina }
  const movimientos = useQuery({
    queryKey: ['kardex', item, filtro],
    queryFn: () => inventarioApi.kardex(item, filtro),
    placeholderData: keepPreviousData,
  })
  const clase = CAMPO

  return (
    <div className="flex flex-col gap-4">
      <ExistenciasPorBodega item={item} unidad={unidad} />

      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <select value={bodega} onChange={(e) => { setBodega(e.target.value); setPagina(0) }} className={clase}>
          <option value="">Todas las bodegas</option>
          {(bodegas.data || []).map((b) => (
            <option key={b.codigo} value={b.codigo}>
              {b.nombre}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          Desde
          <input type="date" value={desde} onChange={(e) => { setDesde(e.target.value); setPagina(0) }} className={clase} />
        </label>
        <label className="flex items-center gap-2 text-sm">
          Hasta
          <input type="date" value={hasta} onChange={(e) => { setHasta(e.target.value); setPagina(0) }} className={clase} />
        </label>
      </div>

      {!bodega && tienePermiso(sesion, 'inventario:ajuste:gestionar') && <p className="text-xs text-tinta/55">Elija una bodega para definir desde qué cantidad avisar que se está acabando.</p>}
      {bodega && tienePermiso(sesion, 'inventario:ajuste:gestionar') && <Minimo key={bodega} bodega={bodega} item={item} />}

      {movimientos.isError && <Alerta>{movimientos.error.message}</Alerta>}
      {movimientos.isPending ? (
        <Cargando />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Movimiento</th>
                  <th className="hidden lg:table-cell">Bodega</th>
                  <th className="text-right">Entró</th>
                  <th className="text-right">Salió</th>
                  <th className="text-right">Quedó</th>
                  <th className="hidden text-right md:table-cell">Costo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tinta/10">
                {movimientos.data.content.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-3 py-8 text-center text-tinta/55">
                      Este producto todavía no tiene movimientos
                    </td>
                  </tr>
                )}
                {movimientos.data.content.map((m, indice) => (
                  <tr key={indice}>
                    <td className="whitespace-nowrap">{fechaHora(m.fecha)}</td>
                    <td>
                      <p>{m.tipoNombre}</p>
                      <p className="text-xs text-tinta/55">{m.documento}</p>
                    </td>
                    <td className="hidden lg:table-cell">{m.bodega}</td>
                    <td className="text-right">{m.entrada === null ? '' : cantidad(m.entrada)}</td>
                    <td className="text-right">{m.salida === null ? '' : cantidad(m.salida)}</td>
                    <td className="text-right font-medium">{cantidad(m.saldo)}</td>
                    <td className="hidden text-right md:table-cell">{pesos(m.costoUnitario)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={movimientos.data.page} totalPaginas={movimientos.data.totalPages} total={movimientos.data.totalElements} onCambiar={setPagina} />
        </div>
      )}
    </div>
  )
}
