import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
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
      <div className="overflow-x-auto border border-azul/10 bg-blanco">
        <table className="w-full text-sm">
          <thead className="bg-azul/5 text-left text-negro/55">
            <tr>
              <th className="px-3 py-2 font-medium">Pago</th>
              <th className="px-3 py-2 font-medium">Proveedor</th>
              <th className="hidden px-3 py-2 font-medium md:table-cell">Salió de</th>
              <th className="px-3 py-2 text-right font-medium">Valor</th>
              {puedeAnular && <th />}
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {pagos.data.content.length === 0 && (
              <tr>
                <td colSpan={5} className="px-3 py-6 text-center text-negro/55">
                  No hay pagos a proveedores
                </td>
              </tr>
            )}
            {pagos.data.content.map((p) => (
              <tr key={p.codigo} className={p.estado === 'ANULADO' ? 'text-negro/55' : ''}>
                <td className="px-3 py-2">
                  <p className="font-medium">
                    {TIPO_PAGO[p.tipo]} {p.numero}
                  </p>
                  <p className="text-xs text-negro/55">
                    {fecha(p.fecha)}
                    {p.estado === 'ANULADO' && ' · anulado'}
                  </p>
                </td>
                <td className="px-3 py-2">{p.proveedor}</td>
                <td className="hidden px-3 py-2 md:table-cell">
                  {p.cuenta} · {p.medio}
                </td>
                <td className="px-3 py-2 text-right">{pesos(p.valor)}</td>
                {puedeAnular && (
                  <td className="px-3 py-2 text-right">
                    {p.estado !== 'ANULADO' && (
                      <button type="button" onClick={() => setAnulando(p.codigo)} className="text-xs text-morado hover:underline">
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
