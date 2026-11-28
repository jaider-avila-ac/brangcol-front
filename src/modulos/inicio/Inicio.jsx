import { Link } from 'react-router'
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
    <div className="flex flex-col gap-4">
      <section className="flex flex-wrap items-center justify-between gap-3 border border-borde bg-superficie px-4 py-3">
        <div>
          <h2 className="text-lg font-semibold text-texto">Hola, {sesion.persona.nombres}</h2>
          <p className="text-sm text-suave">¿Qué quiere hacer hoy?</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {accesos.map((acceso) => (
            <Link key={acceso.ruta} to={acceso.ruta} className="flex items-center gap-2 border border-borde px-3 py-2 text-sm text-texto hover:border-marca hover:text-marca">
              <i className={'bi text-marca ' + acceso.icono} />
              {acceso.texto}
            </Link>
          ))}
        </div>
      </section>
      {conTablero && <Tablero />}
    </div>
  )
}
