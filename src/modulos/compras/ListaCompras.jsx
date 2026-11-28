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
import { ESTADO_RECEPCION, estadoCompra } from './textos'

export default function ListaCompras() {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const [soloPendientes, setSoloPendientes] = useState(false)
  const [porRecibir, setPorRecibir] = useState(false)
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const compras = useQuery({
    queryKey: ['compras', busqueda, soloPendientes, porRecibir, pagina],
    queryFn: () => comprasApi.listar({ texto: busqueda, soloPendientes, porRecibir, pagina }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por proveedor, número o factura" className="w-full border border-borde bg-superficie py-2 pr-3 pl-9 text-sm outline-none focus:border-marca" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloPendientes} onChange={(e) => { setSoloPendientes(e.target.checked); setPagina(0) }} className="accent-marca" />
          Solo las que se deben
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={porRecibir} onChange={(e) => { setPorRecibir(e.target.checked); setPagina(0) }} className="accent-marca" />
          Solo las que faltan por llegar
        </label>
        {tienePermiso(sesion, 'compras:compra:gestionar') && (
          <button type="button" onClick={() => navegar('/compras/nueva')} className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-sobre-marca hover:bg-marca-hover">
            <i className="bi bi-plus-lg" /> Nueva compra
          </button>
        )}
      </div>
      {compras.isPending && <Cargando />}
      {compras.isError && <Alerta>{compras.error.message}</Alerta>}
      {compras.data && (
        <>
          <div className="overflow-x-auto border border-borde bg-superficie">
            <table className="w-full text-sm">
              <thead className="bg-superficie-alt text-left text-suave">
                <tr>
                  <th className="px-3 py-2 font-medium">Compra</th>
                  <th className="px-3 py-2 font-medium">Proveedor</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">Estado</th>
                  <th className="hidden px-3 py-2 font-medium lg:table-cell">Mercancía</th>
                  <th className="px-3 py-2 text-right font-medium">Total</th>
                  <th className="px-3 py-2 text-right font-medium">Debe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {compras.data.content.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-6 text-center text-suave">
                      No hay compras registradas
                    </td>
                  </tr>
                )}
                {compras.data.content.map((c) => (
                  <tr key={c.codigo} onClick={() => navegar('/compras/' + c.codigo)} className={'cursor-pointer hover:bg-superficie-alt ' + (c.estado === 'ANULADA' ? 'text-suave' : '')}>
                    <td className="px-3 py-2">
                      <p className="font-medium">{c.numero}</p>
                      <p className="text-xs text-suave">{c.facturaProveedor ? 'Factura ' + c.facturaProveedor : 'Sin factura'}</p>
                    </td>
                    <td className="px-3 py-2">{c.proveedor}</td>
                    <td className="hidden px-3 py-2 md:table-cell">{fecha(c.fecha)}</td>
                    <td className="hidden px-3 py-2 sm:table-cell">{estadoCompra(c)}</td>
                    <td className={'hidden px-3 py-2 lg:table-cell ' + (c.estado === 'CONFIRMADA' && (c.estadoRecepcion === 'PENDIENTE' || c.estadoRecepcion === 'PARCIAL') ? 'font-semibold text-marca' : 'text-suave')}>
                      {c.estado === 'CONFIRMADA' ? ESTADO_RECEPCION[c.estadoRecepcion] : '—'}
                    </td>
                    <td className="px-3 py-2 text-right">{pesos(c.total)}</td>
                    <td className="px-3 py-2 text-right font-medium">{Number(c.saldo) > 0 ? pesos(c.saldo) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={compras.data.totalPages} total={compras.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
