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
      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Nombre</th>
              <th className="hidden sm:table-cell">Tipo</th>
              <th>El dinero llega a</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {medios.data.map((m) => (
              <tr key={m.codigo} onClick={() => editable && setEditando(m)} className={(editable ? 'cursor-pointer ' : '') + (m.activo ? '' : 'text-tinta/55')}>
                <td>
                  <p className="font-medium">{m.nombre}</p>
                  <p className="text-xs text-tinta/55">
                    {m.requiereReferencia ? 'Pide número de referencia' : 'Sin referencia'}
                    {!m.activo && ' · inactivo'}
                  </p>
                </td>
                <td className="hidden sm:table-cell">{m.medioDianNombre}</td>
                <td>{m.cuentaNombre || (m.esEfectivo ? 'La caja del turno' : 'Se elige al cobrar')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
