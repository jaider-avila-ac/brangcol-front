import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../../components/ui/Anular'
import { comprasApi } from './api'
import { TIPO_PAGO } from './textos'

// Pagos y anticipos a proveedores; un pago se anula y el dinero vuelve a su caja o banco
export default function PagosProveedores() {
  const { data: sesion } = useSesion()
  const consultas = useQueryClient()
  const [pagina, setPagina] = useState(0)
  const [anulando, setAnulando] = useState(null)
  const pagos = useQuery({ queryKey: ['compras', 'pagos', pagina], queryFn: () => comprasApi.pagos(pagina), placeholderData: keepPreviousData })
  const anular = useMutation({
    mutationFn: (motivo) => comprasApi.anularPago(anulando, motivo),
    onSuccess: () => {
      setAnulando(null)
      consultas.invalidateQueries({ queryKey: ['compras'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
    },
  })
  const puedeAnular = tienePermiso(sesion, 'compras:pago:gestionar')

  if (pagos.isPending) {
    return <Cargando />
  }
  if (pagos.isError) {
    return <Alerta>{pagos.error.message}</Alerta>
  }
  return (
    <div className="flex flex-col gap-4">
      {anulando && (
        <Anular texto="Anular pago" ayuda="Las compras vuelven a deber ese valor y el dinero regresa a la caja o banco." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
      )}
      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Pago</th>
              <th>Proveedor</th>
              <th className="hidden md:table-cell">Salió de</th>
              <th className="text-right">Valor</th>
              {puedeAnular && <th />}
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {pagos.data.content.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-tinta/55">
                  No hay pagos a proveedores
                </td>
              </tr>
            )}
            {pagos.data.content.map((p) => (
              <tr key={p.codigo} className={p.estado === 'ANULADO' ? 'text-tinta/55' : ''}>
                <td>
                  <p className="font-medium">
                    {TIPO_PAGO[p.tipo]} {p.numero}
                  </p>
                  <p className="text-xs text-tinta/55">
                    {fecha(p.fecha)}
                    {p.estado === 'ANULADO' && ' · anulado'}
                  </p>
                </td>
                <td>{p.proveedor}</td>
                <td className="hidden md:table-cell">
                  {p.cuenta} · {p.medio}
                </td>
                <td className="text-right">{pesos(p.valor)}</td>
                {puedeAnular && (
                  <td className="text-right">
                    {p.estado !== 'ANULADO' && (
                      <button type="button" onClick={() => setAnulando(p.codigo)} className="text-xs text-acento hover:underline">
                        Anular
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Paginacion pagina={pagina} totalPaginas={pagos.data.totalPages} total={pagos.data.totalElements} onCambiar={setPagina} />
    </div>
  )
}
