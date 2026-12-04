import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { cantidad, fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../../components/ui/Anular'
import { inventarioApi } from './api'
import Dato from '../../components/ui/Dato'
import { CLASES, ESTADOS } from './textos'

export default function DetalleAjuste() {
  const { codigo } = useParams()
  const { data: sesion } = useSesion()
  const consultas = useQueryClient()
  const ajuste = useQuery({ queryKey: ['ajuste', codigo], queryFn: () => inventarioApi.ajuste(codigo) })
  const anular = useMutation({
    mutationFn: (motivo) => inventarioApi.anularAjuste(codigo, motivo),
    onSuccess: (datos) => {
      consultas.setQueryData(['ajuste', codigo], datos)
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      consultas.invalidateQueries({ queryKey: ['ajustes'] })
    },
  })

  if (ajuste.isPending) {
    return <Cargando />
  }
  if (ajuste.isError) {
    return <Alerta>{ajuste.error.message}</Alerta>
  }
  const a = ajuste.data
  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <Link to="/inventario?ver=movimientos" className="text-sm text-acento hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>

      <section className="grid grid-cols-2 gap-4 caja md:grid-cols-4">
        <Dato etiqueta="Número" valor={a.numero} />
        <Dato etiqueta="Qué fue" valor={CLASES[a.clase]} />
        <Dato etiqueta="Bodega" valor={a.bodega} />
        <Dato etiqueta="Fecha" valor={fecha(a.fecha)} />
        <div className="col-span-2 md:col-span-3">
          <Dato etiqueta="Motivo" valor={a.motivo} />
        </div>
        <Dato etiqueta="Estado" valor={ESTADOS[a.estado]} />
      </section>

      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Movimiento</th>
              <th className="text-right">Cantidad</th>
              <th className="text-right">Costo por unidad</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {a.lineas.map((l) => (
              <tr key={l.item}>
                <td>{l.nombre}</td>
                <td>{l.sentido === 'ENTRADA' ? 'Entró' : 'Salió'}</td>
                <td className="text-right whitespace-nowrap">
                  {cantidad(l.cantidad)} {l.unidad}
                </td>
                <td className="text-right">{l.costo === null ? 'Costo actual' : pesos(l.costo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {a.estado === 'APLICADO' && tienePermiso(sesion, 'inventario:ajuste:gestionar') && (
        <div>
          <Anular
            texto="Anular"
            ayuda="Las cantidades vuelven a como estaban antes de este registro."
            cargando={anular.isPending}
            error={anular.error}
            onAnular={(motivo) => anular.mutate(motivo)}
          />
        </div>
      )}
    </div>
  )
}
