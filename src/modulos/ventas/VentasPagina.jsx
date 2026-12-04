import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { useDemora } from '../../components/ui/useDemora'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { ventasApi } from './api'
import { CLASE, estadoVenta } from './textos'

export default function VentasPagina() {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const [clase, setClase] = useState('')
  const [soloPendientes, setSoloPendientes] = useState(false)
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const ventas = useQuery({
    queryKey: ['ventas', busqueda, clase, soloPendientes, pagina],
    queryFn: () => ventasApi.listar({ texto: busqueda, clase, soloPendientes, pagina }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por número, cliente o documento" className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento" />
        </div>
        <select value={clase} onChange={(e) => { setClase(e.target.value); setPagina(0) }} className="border border-tinta/10 bg-lienzo px-3 py-2 text-sm">
          <option value="">Facturas y ventas rápidas</option>
          <option value="FACTURA">Solo facturas</option>
          <option value="COMPROBANTE_POS">Solo ventas rápidas</option>
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloPendientes} onChange={(e) => { setSoloPendientes(e.target.checked); setPagina(0) }} className="accent-acento" />
          Solo las que deben
        </label>
        {tienePermiso(sesion, 'ventas:factura:emitir') && (
          <button type="button" onClick={() => navegar('/ventas/nueva')} className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-blanco hover:bg-morado">
            <i className="bi bi-plus-lg" /> Nueva factura
          </button>
        )}
      </div>
      {ventas.isPending && <Cargando />}
      {ventas.isError && <Alerta>{ventas.error.message}</Alerta>}
      {ventas.data && (
        <>
          <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th className="hidden md:table-cell">Fecha</th>
                  <th className="hidden lg:table-cell">Vendedor</th>
                  <th className="hidden sm:table-cell">Estado</th>
                  <th className="text-right">Total</th>
                  <th className="text-right">Debe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tinta/10">
                {ventas.data.content.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-6 text-center text-tinta/55">
                      No hay ventas registradas
                    </td>
                  </tr>
                )}
                {ventas.data.content.map((v) => (
                  <tr key={v.codigo} onClick={() => navegar('/ventas/' + v.codigo)} className={'cursor-pointer ' + (v.estado === 'ANULADA' ? 'text-tinta/55' : '')}>
                    <td>
                      <p className="font-medium">{v.numero}</p>
                      <p className="text-xs text-tinta/55">{CLASE[v.clase]}</p>
                    </td>
                    <td>{v.cliente}</td>
                    <td className="hidden md:table-cell">{fecha(v.fecha)}</td>
                    <td className="hidden lg:table-cell">{v.vendedor || '—'}</td>
                    <td className="hidden sm:table-cell">{estadoVenta(v)}</td>
                    <td className="text-right">{pesos(v.total)}</td>
                    <td className="text-right font-medium">{Number(v.saldo) > 0 ? pesos(v.saldo) : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={ventas.data.totalPages} total={ventas.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
