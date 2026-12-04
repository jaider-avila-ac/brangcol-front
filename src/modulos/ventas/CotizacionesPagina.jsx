import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { useDemora } from '../../components/ui/useDemora'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { cotizacionesApi } from './api'
import { estadoCotizacion } from './textos'

export default function CotizacionesPagina() {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const [soloPendientes, setSoloPendientes] = useState(false)
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const cotizaciones = useQuery({
    queryKey: ['cotizaciones', busqueda, soloPendientes, pagina],
    queryFn: () => cotizacionesApi.listar({ texto: busqueda, estado: soloPendientes ? 'PENDIENTES' : '', pagina }),
    placeholderData: keepPreviousData,
  })

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-64 flex-1">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
          <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por número o cliente" className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={soloPendientes} onChange={(e) => { setSoloPendientes(e.target.checked); setPagina(0) }} className="accent-acento" />
          Solo las que faltan por facturar
        </label>
        {tienePermiso(sesion, 'ventas:cotizacion:gestionar') && (
          <button type="button" onClick={() => navegar('/cotizaciones/nueva')} className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-blanco hover:bg-morado">
            <i className="bi bi-plus-lg" /> Nueva cotización
          </button>
        )}
      </div>
      {cotizaciones.isPending && <Cargando />}
      {cotizaciones.isError && <Alerta>{cotizaciones.error.message}</Alerta>}
      {cotizaciones.data && (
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
                </tr>
              </thead>
              <tbody className="divide-y divide-tinta/10">
                {cotizaciones.data.content.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-tinta/55">
                      No hay cotizaciones
                    </td>
                  </tr>
                )}
                {cotizaciones.data.content.map((c) => (
                  <tr key={c.codigo} onClick={() => navegar('/cotizaciones/' + c.codigo)} className={'cursor-pointer ' + (c.estado === 'ANULADA' ? 'text-tinta/55' : '')}>
                    <td>
                      <p className="font-medium">{c.numero}</p>
                      {c.revision > 1 && <p className="text-xs text-tinta/55">Corregida {c.revision - 1} {c.revision === 2 ? 'vez' : 'veces'}</p>}
                    </td>
                    <td>{c.cliente}</td>
                    <td className="hidden md:table-cell">{fecha(c.fecha)}</td>
                    <td className="hidden lg:table-cell">{c.vendedor || '—'}</td>
                    <td className="hidden sm:table-cell">{estadoCotizacion(c)}</td>
                    <td className="text-right">{pesos(c.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={cotizaciones.data.totalPages} total={cotizaciones.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
