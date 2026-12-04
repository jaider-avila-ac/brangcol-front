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
        <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
        <input value={texto} onChange={(e) => { setTexto(e.target.value); setPagina(0) }} placeholder="Buscar por número o cliente" className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento" />
      </div>
      {recibos.isPending && <Cargando />}
      {recibos.isError && <Alerta>{recibos.error.message}</Alerta>}
      {recibos.data && (
        <>
          <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Recibo</th>
                  <th>Cliente</th>
                  <th className="hidden md:table-cell">Fecha</th>
                  <th className="text-right">Valor</th>
                  <th className="hidden sm:table-cell">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-tinta/10">
                {recibos.data.content.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-3 py-6 text-center text-tinta/55">
                      No hay recibos
                    </td>
                  </tr>
                )}
                {recibos.data.content.map((r) => (
                  <tr key={r.codigo} onClick={() => navegar('/cartera/recibos/' + r.codigo)} className={'cursor-pointer ' + (r.estado === 'ANULADO' ? 'text-tinta/55' : '')}>
                    <td>
                      <p className="font-medium">{r.numero}</p>
                      <p className="text-xs text-tinta/55">{TIPO_RECIBO[r.tipo]}</p>
                    </td>
                    <td>{r.cliente}</td>
                    <td className="hidden md:table-cell">{fecha(r.fecha)}</td>
                    <td className="text-right">{pesos(r.valor)}</td>
                    <td className="hidden sm:table-cell">{r.estado === 'ANULADO' ? 'Anulado' : 'Activo'}</td>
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
