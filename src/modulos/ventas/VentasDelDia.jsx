import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Cifra from '../../components/ui/Cifra'
import Paginacion from '../../components/ui/Paginacion'
import Seccion from '../../components/ui/Seccion'
import { CAMPO } from '../../components/ui/estilosCampo'
import { hoy } from '../../config/fechas'
import { pesos } from '../../config/formato'
import { ventasApi } from './api'
import { estadoVenta } from './textos'

const CLASE = 'COMPROBANTE_POS'

// Las ventas rapidas de un dia (hoy por defecto): cuanto se vendio, cuantas ventas y cuales
export default function VentasDelDia() {
  const navegar = useNavigate()
  const [dia, setDia] = useState(hoy())
  const [pagina, setPagina] = useState(0)
  const resumen = useQuery({ queryKey: ['ventas', 'del-dia', dia], queryFn: () => ventasApi.delDia(dia, CLASE) })
  const lista = useQuery({
    queryKey: ['ventas', 'lista-del-dia', dia, pagina],
    queryFn: () => ventasApi.listar({ clase: CLASE, fecha: dia, pagina, tamano: 20 }),
    placeholderData: keepPreviousData,
  })

  function cambiarDia(valor) {
    if (valor) {
      setDia(valor)
      setPagina(0)
    }
  }

  return (
    <Seccion titulo="Ventas rápidas del día">
      <div className="flex flex-wrap items-end gap-3">
        <input type="date" value={dia} max={hoy()} onChange={(e) => cambiarDia(e.target.value)} className={CAMPO} />
        {resumen.data && (
          <>
            <Cifra marco etiqueta="Total del día" valor={pesos(resumen.data.total)} fuerte />
            <Cifra marco etiqueta="Ventas" valor={resumen.data.ventas} />
          </>
        )}
      </div>
      {lista.data && (
        <>
          <div className="overflow-x-auto border border-tinta/10">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Número</th>
                  <th>Cliente</th>
                  <th className="hidden md:table-cell">Vendedor</th>
                  <th className="text-right">Total</th>
                  <th className="hidden sm:table-cell">Estado</th>
                </tr>
              </thead>
              <tbody>
                {lista.data.content.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-tinta/55">
                      No hay ventas rápidas este día
                    </td>
                  </tr>
                )}
                {lista.data.content.map((v) => (
                  <tr key={v.codigo} onClick={() => navegar('/ventas/' + v.codigo)} className={'cursor-pointer ' + (v.estado === 'ANULADA' ? 'text-tinta/55 line-through' : '')}>
                    <td className="font-medium">{v.numero}</td>
                    <td>{v.cliente}</td>
                    <td className="hidden md:table-cell">{v.vendedor || '—'}</td>
                    <td className="text-right">{pesos(v.total)}</td>
                    <td className="hidden sm:table-cell">{estadoVenta(v)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={lista.data.totalPages} total={lista.data.totalElements} onCambiar={setPagina} />
        </>
      )}
    </Seccion>
  )
}
