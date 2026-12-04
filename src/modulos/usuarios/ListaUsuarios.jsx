import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Selector from '../../components/ui/Selector'
import { usuariosApi } from './api'
import { opcionesDeRoles, useRoles } from './useRoles'
import { fechaHora } from '../../config/formato'

export default function ListaUsuarios({ puedeGestionar }) {
  const consultas = useQueryClient()
  const usuarios = useQuery({ queryKey: ['usuarios'], queryFn: usuariosApi.listar })
  const roles = useRoles()
  const refrescar = () => consultas.invalidateQueries({ queryKey: ['usuarios'] })
  const cambiarRol = useMutation({ mutationFn: (datos) => usuariosApi.cambiarRol(datos.codigo, datos.rol), onSuccess: refrescar })
  const cambiarEstado = useMutation({
    mutationFn: (datos) => usuariosApi.cambiarEstado(datos.codigo, datos.activo),
    onSuccess: refrescar,
  })

  if (usuarios.isPending) {
    return <Cargando />
  }
  const error = usuarios.error || cambiarRol.error || cambiarEstado.error

  return (
    <div className="flex flex-col gap-3">
      {error && <Alerta>{error.message}</Alerta>}
      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Rol</th>
              <th>Último ingreso</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {(usuarios.data || []).map((usuario) => {
              const editable = puedeGestionar && !usuario.esYo && !usuario.esPropietario
              return (
                <tr key={usuario.codigo} className={usuario.activo ? '' : 'text-tinta/55'}>
                  <td>
                    <p className="font-medium">
                      {[usuario.nombres, usuario.apellidos].filter(Boolean).join(' ')}
                      {usuario.esYo && <span className="ml-2 text-xs text-tinta/55">(usted)</span>}
                    </p>
                    <p className="text-xs text-tinta/55">{usuario.correo}</p>
                  </td>
                  <td>
                    {editable && usuario.activo ? (
                      <Selector
                        id={'rol-' + usuario.codigo}
                        value={usuario.rol.codigo}
                        opciones={opcionesDeRoles(roles.data)}
                        disabled={cambiarRol.isPending}
                        onChange={(evento) => cambiarRol.mutate({ codigo: usuario.codigo, rol: evento.target.value })}
                      />
                    ) : (
                      <span>
                        {usuario.rol.nombre}
                        {usuario.esPropietario && <span className="ml-2 bg-marca px-1.5 py-0.5 text-xs text-blanco">Principal</span>}
                      </span>
                    )}
                  </td>
                  <td>{usuario.ultimoIngreso ? fechaHora(usuario.ultimoIngreso) : 'Nunca'}</td>
                  <td>
                    {editable ? (
                      <button
                        type="button"
                        disabled={cambiarEstado.isPending}
                        onClick={() => cambiarEstado.mutate({ codigo: usuario.codigo, activo: !usuario.activo })}
                        className={'border px-2 py-1 text-xs ' + (usuario.activo ? 'border-tinta/10 hover:bg-tinta/5' : 'border-acento text-acento hover:bg-tinta/5')}
                      >
                        {usuario.activo ? 'Desactivar' : 'Activar'}
                      </button>
                    ) : (
                      <span>{usuario.activo ? 'Activo' : 'Inactivo'}</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
