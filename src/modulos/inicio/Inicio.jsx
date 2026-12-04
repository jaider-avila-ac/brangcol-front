import { Link } from 'react-router'
import { Isotipo } from '../../components/marca/Logo'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Tablero from './Tablero'

const ACCESOS = [
  { ruta: '/venta-rapida', texto: 'Nueva venta', icono: 'bi-lightning-charge', permiso: 'ventas:pos:vender' },
  { ruta: '/cotizaciones/nueva', texto: 'Cotización', icono: 'bi-file-earmark-text', permiso: 'ventas:cotizacion:gestionar' },
  { ruta: '/cartera', texto: 'Cartera', icono: 'bi-wallet2', permiso: 'cartera:estado_cuenta:consultar' },
  { ruta: '/compras/nueva', texto: 'Compra', icono: 'bi-cart3', permiso: 'compras:compra:gestionar' },
  { ruta: '/terceros', texto: 'Clientes', icono: 'bi-people', permiso: 'terceros:tercero:consultar' },
  { ruta: '/productos', texto: 'Productos', icono: 'bi-box-seam', permiso: 'productos:item:consultar' },
]

export default function Inicio() {
  const { data: sesion } = useSesion()
  const accesos = ACCESOS.filter((acceso) => tienePermiso(sesion, acceso.permiso))
  const conTablero = tienePermiso(sesion, 'reportes:general:consultar')

  return (
    <div className="flex flex-col gap-5">
      <section className="relative flex flex-wrap items-center justify-between gap-5 overflow-hidden bg-marca px-6 py-6">
        <div className="relative z-10">
          <h2 className="text-2xl font-light text-blanco">
            Hola, <span className="font-semibold">{sesion.persona.nombres}</span>
          </h2>
          <p className="mt-1 text-sm text-blanco/60">¿Qué quiere hacer hoy?</p>
        </div>
        <div className="relative z-10 flex flex-wrap gap-2">
          {accesos.map((acceso) => (
            <Link
              key={acceso.ruta}
              to={acceso.ruta}
              className="group flex items-center gap-2 border border-blanco/15 px-3.5 py-2 text-sm text-blanco hover:border-turquesa hover:bg-lienzo hover:text-titulo"
            >
              <i className={'bi text-turquesa group-hover:text-acento ' + acceso.icono} />
              {acceso.texto}
            </Link>
          ))}
        </div>
        <Isotipo fondo="oscuro" className="pointer-events-none absolute -top-10 right-1/3 h-48 w-auto opacity-[0.05]" />
      </section>
      {conTablero && <Tablero />}
    </div>
  )
}
