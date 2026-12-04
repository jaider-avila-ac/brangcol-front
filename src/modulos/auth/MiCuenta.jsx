import Titulo from '../../components/ui/Titulo'
import CambiarContrasena from './CambiarContrasena'
import MiFoto from './MiFoto'
import MisSesiones from './MisSesiones'
import { useSesion } from './useSesion'

export default function MiCuenta() {
  const { data: sesion } = useSesion()

  return (
    <>
      <Titulo descripcion="Sus datos, su contraseña y los dispositivos donde tiene sesión abierta">Mi cuenta</Titulo>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <section className="border border-azul/10 bg-blanco p-4">
          <h2 className="mb-3 font-semibold text-morado">Datos</h2>
          <div className="mb-4">
            <MiFoto />
          </div>
          <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            <dt className="text-negro/55">Nombre</dt>
            <dd>{[sesion.persona.nombres, sesion.persona.apellidos].filter(Boolean).join(' ')}</dd>
            <dt className="text-negro/55">Correo</dt>
            <dd className="break-all">{sesion.persona.correo}</dd>
            <dt className="text-negro/55">Empresa</dt>
            <dd>{sesion.empresa.razonSocial}</dd>
            <dt className="text-negro/55">Rol</dt>
            <dd>{sesion.rol.nombre}</dd>
          </dl>
        </section>
        <CambiarContrasena />
        <div className="xl:col-span-2">
          <MisSesiones />
        </div>
      </div>
    </>
  )
}
