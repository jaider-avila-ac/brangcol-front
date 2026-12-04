import { Link, useSearchParams } from 'react-router'
import Pestanas from '../../components/ui/Pestanas'
import Titulo from '../../components/ui/Titulo'
import { tienePermiso, useSesion } from '../auth/useSesion'
import CajasBancos from './CajasBancos'
import Conceptos from './Conceptos'
import MediosPago from './MediosPago'
import Turnos from './Turnos'

const PESTANAS = [
  { id: 'cajas', texto: 'Cajas y bancos', icono: 'bi-safe' },
  { id: 'turnos', texto: 'Turnos', icono: 'bi-clock-history' },
  { id: 'medios', texto: 'Medios de pago', icono: 'bi-credit-card' },
  { id: 'conceptos', texto: 'Conceptos', icono: 'bi-tags' },
]

// Donde esta el dinero, como se cobra y en que se gasta. Abrir y cerrar turnos va en "Turno de caja".
export default function CajasPagina() {
  const { data: sesion } = useSesion()
  const [parametros, setParametros] = useSearchParams()
  const pedida = parametros.get('ver')
  const activa = PESTANAS.some((p) => p.id === pedida) ? pedida : 'cajas'
  const administraCajas = tienePermiso(sesion, 'tesoreria:cuenta:gestionar')

  return (
    <>
      <Titulo>
        Cajas, cuentas bancarias y medios de pago de la empresa.
        {tienePermiso(sesion, 'ventas:turno:gestionar') && (
          <>
            {' '}
            Para abrir o cerrar su turno vaya a{' '}
            <Link to="/turno" className="text-morado hover:underline">
              Turno de caja
            </Link>
            .
          </>
        )}
      </Titulo>
      <Pestanas pestanas={PESTANAS} activa={activa} onCambiar={(id) => setParametros({ ver: id }, { replace: true })} />
      {activa === 'cajas' && <CajasBancos editable={administraCajas} />}
      {activa === 'turnos' && <Turnos />}
      {activa === 'medios' && <MediosPago editable={administraCajas} />}
      {activa === 'conceptos' && <Conceptos editable={tienePermiso(sesion, 'tesoreria:concepto:gestionar')} />}
    </>
  )
}
