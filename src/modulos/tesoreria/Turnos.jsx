import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { fechaHora, pesos } from '../../config/formato'
import { tesoreriaApi } from './api'

function textoDiferencia(t) {
  if (t.estado === 'ABIERTO') {
    return 'Abierto'
  }
  const d = Number(t.diferencia)
  if (d === 0) {
    return 'Cuadró'
  }
  return d > 0 ? 'Sobraron ' + pesos(d) : 'Faltaron ' + pesos(-d)
}

// Historial de turnos de todas las cajas, con lo que sobro o falto en cada cierre
export default function Turnos() {
  const navegar = useNavigate()
  const [pagina, setPagina] = useState(0)
  const turnos = useQuery({ queryKey: ['turnos', pagina], queryFn: () => tesoreriaApi.turnos(pagina), placeholderData: keepPreviousData })

  if (turnos.isPending) {
    return <Cargando />
  }
  if (turnos.isError) {
    return <Alerta>{turnos.error.message}</Alerta>
  }
  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Caja</th>
              <th className="hidden sm:table-cell">Cajero</th>
              <th>Abierto</th>
              <th className="hidden text-right md:table-cell">Base</th>
              <th className="text-right">Resultado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {turnos.data.content.length === 0 && (
              <tr>
                <td colSpan="5" className="px-3 py-8 text-center text-tinta/55">
                  Todavía no se ha abierto ningún turno
                </td>
              </tr>
            )}
            {turnos.data.content.map((t) => (
              <tr key={t.codigo} onClick={() => navegar('/cajas/turnos/' + t.codigo)} className="cursor-pointer">
                <td>{t.cajaNombre}</td>
                <td className="hidden sm:table-cell">{t.cajero}</td>
                <td className="whitespace-nowrap">{fechaHora(t.abiertoEn)}</td>
                <td className="hidden text-right md:table-cell">{pesos(t.baseInicial)}</td>
                <td className={'px-3 py-2 text-right whitespace-nowrap ' + (t.estado === 'CERRADO' && Number(t.diferencia) !== 0 ? 'font-semibold text-acento' : '')}>{textoDiferencia(t)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={turnos.data.page} totalPaginas={turnos.data.totalPages} total={turnos.data.totalElements} onCambiar={setPagina} />
    </div>
  )
}
