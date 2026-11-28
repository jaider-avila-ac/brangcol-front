import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { useDemora } from '../../components/ui/useDemora'
import { fecha, pesos } from '../../config/formato'
import { carteraApi } from './api'
import { TIPO_RECIBO } from './textos'

export default function ListaRecibos() {
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const [pagina, setPagina] = useState(0)
  const busqueda = useDemora(texto.trim())
  const recibos = useQuery({ queryKey: ['cartera', 'recibos', busqueda, pagina], queryFn: () => carteraApi.recibos({ texto: busqueda, pagina }), placeholderData: keepPreviousData })

  return (
    <div className="flex flex-col gap-4">
      <div className="relative max-w-xl">
        <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
        <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por número o cliente" className="w-full border border-borde bg-superficie py-2 pr-3 pl-9 text-sm outline-none focus:border-marca" />
      </div>
      {recibos.isPending && <Cargando />}
      {recibos.isError && <Alerta>{recibos.error.message}</Alerta>}
      {recibos.data && (
        <>
          <div className="overflow-x-auto border border-borde bg-superficie">
            <table className="w-full text-sm">
              <thead className="bg-superficie-alt text-left text-suave">
                <tr>
                  <th className="px-3 py-2 font-medium">Recibo</th>
                  <th className="px-3 py-2 font-medium">Cliente</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
                  <th className="px-3 py-2 text-right font-medium">Valor</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borde">
                {recibos.data.content.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-suave">
                      No hay recibos
                    </td>
                  </tr>
                )}
                {recibos.data.content.map((r) => (
                  <tr key={r.codigo} onClick={() => navegar('/cartera/recibos/' + r.codigo)} className={'cursor-pointer hover:bg-superficie-alt ' + (r.estado === 'ANULADO' ? 'text-suave' : '')}>
                    <td className="px-3 py-2">
                      <p className="font-medium">{r.numero}</p>
                      <p className="text-xs text-suave">{TIPO_RECIBO[r.tipo]}</p>
                    </td>
                    <td className="px-3 py-2">{r.cliente}</td>
                    <td className="hidden px-3 py-2 md:table-cell">{fecha(r.fecha)}</td>
                    <td className="px-3 py-2 text-right">{pesos(r.valor)}</td>
                    <td className="hidden px-3 py-2 sm:table-cell">{r.estado === 'ANULADO' ? 'Anulado' : 'Activo'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={recibos.data.totalPages} total={recibos.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </div>
  )
}
