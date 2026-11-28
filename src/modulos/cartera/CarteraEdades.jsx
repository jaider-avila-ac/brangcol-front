import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { useDemora } from '../../components/ui/useDemora'
import { pesos } from '../../config/formato'
import ClienteVenta from '../ventas/ClienteVenta'
import { carteraApi } from './api'

const COLUMNAS = [
  { campo: 'vigente', texto: 'Al día' },
  { campo: 'dias1a30', texto: '1 a 30 días' },
  { campo: 'dias31a60', texto: '31 a 60' },
  { campo: 'dias61a90', texto: '61 a 90' },
  { campo: 'mas90', texto: 'Más de 90' },
]

function valor(v) {
  return Number(v) > 0 ? pesos(v) : '—'
}

// Cartera por edades: cuanto debe cada cliente segun los dias de vencida
export default function CarteraEdades() {
  const navegar = useNavigate()
  const [texto, setTexto] = useState('')
  const busqueda = useDemora(texto.trim())
  const edades = useQuery({ queryKey: ['cartera', 'edades', busqueda], queryFn: () => carteraApi.edades(busqueda), placeholderData: keepPreviousData })

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="relative">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-suave" />
          <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Filtrar los que deben por nombre o documento" className="w-full border border-borde bg-superficie py-2 pr-3 pl-9 text-sm outline-none focus:border-marca" />
        </div>
        <div>
          <ClienteVenta cliente={null} credito={false} ayuda="Busque cualquier cliente para ver su estado de cuenta o recibirle un anticipo." onCambiar={(c) => c && navegar('/cartera/clientes/' + c.codigo)} />
        </div>
      </div>
      {edades.isPending && <Cargando />}
      {edades.isError && <Alerta>{edades.error.message}</Alerta>}
      {edades.data && (
        <div className="overflow-x-auto border border-borde bg-superficie">
          <table className="w-full text-sm">
            <thead className="bg-superficie-alt text-left text-suave">
              <tr>
                <th className="px-3 py-2 font-medium">Cliente</th>
                {COLUMNAS.map((c) => (
                  <th key={c.campo} className="hidden px-3 py-2 text-right font-medium md:table-cell">
                    {c.texto}
                  </th>
                ))}
                <th className="px-3 py-2 text-right font-medium">Debe</th>
                <th className="hidden px-3 py-2 text-right font-medium lg:table-cell">A favor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {edades.data.clientes.length === 0 && (
                <tr>
                  <td colSpan={8} className="px-3 py-6 text-center text-suave">
                    Ningún cliente debe
                  </td>
                </tr>
              )}
              {edades.data.clientes.map((c) => (
                <tr key={c.codigo} onClick={() => navegar('/cartera/clientes/' + c.codigo)} className="cursor-pointer hover:bg-superficie-alt">
                  <td className="px-3 py-2">
                    <p className="font-medium">{c.nombre}</p>
                    {c.documento && <p className="text-xs text-suave">{c.documento}</p>}
                  </td>
                  {COLUMNAS.map((col) => (
                    <td key={col.campo} className={'hidden px-3 py-2 text-right md:table-cell ' + (col.campo !== 'vigente' && Number(c[col.campo]) > 0 ? 'text-marca' : '')}>
                      {valor(c[col.campo])}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold">{pesos(c.total)}</td>
                  <td className="hidden px-3 py-2 text-right lg:table-cell">{valor(c.saldoFavor)}</td>
                </tr>
              ))}
            </tbody>
            {edades.data.clientes.length > 0 && (
              <tfoot className="bg-superficie-alt font-semibold">
                <tr>
                  <td className="px-3 py-2">Total</td>
                  {COLUMNAS.map((c) => (
                    <td key={c.campo} className="hidden px-3 py-2 text-right md:table-cell">
                      {valor(edades.data.totales[c.campo])}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right">{pesos(edades.data.totales.total)}</td>
                  <td className="hidden lg:table-cell" />
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      )}
    </div>
  )
}
