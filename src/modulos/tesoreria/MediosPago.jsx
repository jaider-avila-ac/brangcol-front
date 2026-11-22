import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { tesoreriaApi } from './api'
import FormularioMedio from './FormularioMedio'

// Con que pagan los clientes (efectivo, Nequi, tarjeta...) y a que cuenta llega ese dinero
export default function MediosPago({ editable }) {
  const medios = useQuery({ queryKey: ['medios'], queryFn: tesoreriaApi.medios })
  const [editando, setEditando] = useState(null)

  if (medios.isPending) {
    return <Cargando />
  }
  if (medios.isError) {
    return <Alerta>{medios.error.message}</Alerta>
  }
  return (
    <div className="flex flex-col gap-4">
      {editable && !editando && (
        <div className="flex justify-end">
          <Boton icono="bi-plus-lg" onClick={() => setEditando('nuevo')}>
            Nuevo medio de pago
          </Boton>
        </div>
      )}
      {editando && <FormularioMedio key={editando === 'nuevo' ? 'nuevo' : editando.codigo} medio={editando === 'nuevo' ? null : editando} onListo={() => setEditando(null)} />}
      <div className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Nombre</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Tipo</th>
              <th className="px-3 py-2 font-medium">El dinero llega a</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {medios.data.map((m) => (
              <tr key={m.codigo} onClick={() => editable && setEditando(m)} className={(editable ? 'cursor-pointer hover:bg-superficie-alt ' : '') + (m.activo ? '' : 'text-suave')}>
                <td className="px-3 py-2">
                  <p className="font-medium">{m.nombre}</p>
                  <p className="text-xs text-suave">
                    {m.requiereReferencia ? 'Pide número de referencia' : 'Sin referencia'}
                    {!m.activo && ' · inactivo'}
                  </p>
                </td>
                <td className="hidden px-3 py-2 sm:table-cell">{m.medioDianNombre}</td>
                <td className="px-3 py-2">{m.cuentaNombre || (m.esEfectivo ? 'La caja del turno' : 'Se elige al cobrar')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
