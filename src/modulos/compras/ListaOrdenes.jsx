import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { useDemora } from '../../components/ui/useDemora'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { comprasApi } from './api'
import { ESTADO_ORDEN } from './textos'

// Ordenes de compra enviadas a los proveedores
export default function ListaOrdenes() {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const [soloPendientes, setSoloPendientes] = useState(false)
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const ordenes = useQuery({
    queryKey: ['ordenes', busqueda, soloPendientes, pagina],
    queryFn: () => comprasApi.ordenes({ texto: busqueda, soloPendientes, pagina }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por número o proveedor" className="w-full border border-borde bg-superficie py-2 pr-3 pl-9 text-sm outline-none focus:border-marca" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloPendientes} onChange={(e) => { setSoloPendientes(e.target.checked); setPagina(0) }} className="accent-marca" />
          Solo las que faltan por comprar
        </label>
        {tienePermiso(sesion, 'compras:compra:gestionar') && (
          <>
          <button type="button" onClick={() => navegar('/compras/ordenes/nueva')} className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-sobre-marca hover:bg-marca-hover">
            <i className="bi bi-plus-lg" /> Nueva orden
          </button>
          <button type="button" onClick={() => navegar('/compras/ordenes/nueva?tipo=REPOSICION')} className="inline-flex items-center gap-2 border border-borde bg-superficie px-4 py-2 text-sm font-medium hover:bg-superficie-alt">
            <i className="bi bi-arrow-repeat" /> Reposición
          </button>
          </>
        )}
      </div>
      {ordenes.isPending && <Cargando />}
      {ordenes.isError && <Alerta>{ordenes.error.message}</Alerta>}
      {ordenes.data && (
        <>
          <div className="overflow-x-auto border border-borde bg-superficie">
            <table className="w-full text-sm">
              <thead className="bg-superficie-alt text-left text-suave">
                <tr>
                  <th className="px-3 py-2 font-medium">Orden</th>
                  <th className="px-3 py-2 font-medium">Proveedor</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Entrega</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">Estado</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {ordenes.data.content.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-suave">
                      No hay órdenes de compra
                    </td>
                  </tr>
                )}
                {ordenes.data.content.map((o) => (
                  <tr key={o.codigo} onClick={() => navegar('/compras/ordenes/' + o.codigo)} className={'cursor-pointer hover:bg-superficie-alt ' + (o.estado === 'ANULADA' ? 'text-suave' : '')}>
                    <td className="px-3 py-2 font-medium">{o.numero}</td>
                    <td className="px-3 py-2">
                      {o.proveedor || <span className="text-suave">Sin proveedor</span>}
                      {o.tipo === 'REPOSICION' && <span className="block text-xs text-suave">Reposición</span>}
                    </td>
                    <td className="hidden px-3 py-2 md:table-cell">{fecha(o.fecha)}</td>
                    <td className="hidden px-3 py-2 md:table-cell">{o.entrega ? fecha(o.entrega) : '—'}</td>
                    <td className="hidden px-3 py-2 sm:table-cell">{ESTADO_ORDEN[o.estado]}</td>
                    <td className="px-3 py-2 text-right">{pesos(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={ordenes.data.totalPages} total={ordenes.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
