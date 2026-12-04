import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { empresaApi } from './api'
import FormularioSede from './FormularioSede'

export default function Sedes({ puedeEditar }) {
  const sedes = useQuery({ queryKey: ['sedes'], queryFn: empresaApi.sedes })
  const [editando, setEditando] = useState(null)

  if (sedes.isPending) {
    return <Cargando />
  }
  if (sedes.isError) {
    return <Alerta>{sedes.error.message}</Alerta>
  }

  return (
    <div className="flex flex-col gap-4">
      {puedeEditar && !editando && (
        <Boton icono="bi-plus-lg" className="self-start" onClick={() => setEditando({ nueva: true })}>
          Nueva sede
        </Boton>
      )}
      {editando && <FormularioSede sede={editando.nueva ? null : editando} onCerrar={() => setEditando(null)} />}

      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Dirección</th>
              <th>Municipio</th>
              <th>Estado</th>
              {puedeEditar && <th />}
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {sedes.data.map((sede) => (
              <tr key={sede.codigo}>
                <td>
                  {sede.nombre}
                  {sede.esPrincipal && <span className="ml-2 bg-marca px-1.5 py-0.5 text-xs text-blanco">Principal</span>}
                </td>
                <td>{sede.direccion}</td>
                <td>{sede.municipio.nombre}</td>
                <td>{sede.activa ? 'Activa' : 'Inactiva'}</td>
                {puedeEditar && (
                  <td className="text-right">
                    <button type="button" onClick={() => setEditando(sede)} className="text-acento hover:underline">
                      Editar
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
