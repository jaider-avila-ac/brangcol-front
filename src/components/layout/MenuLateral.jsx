import { RUTA_API } from '../../api/cliente'
import Logo, { Isotipo } from '../marca/Logo'
import { menu } from '../../config/menu'
import { tienePermiso, useSesion } from '../../modulos/auth/useSesion'
import CerrarSesion from './CerrarSesion'
import GrupoContraido from './GrupoContraido'
import GrupoMenu from './GrupoMenu'

function gruposVisibles(sesion) {
  const grupos = []
  for (const grupo of menu) {
    const items = grupo.items.filter((item) => tienePermiso(sesion, item.permiso))
    if (items.length > 0) {
      grupos.push({ ...grupo, items })
    }
  }
  return grupos
}

export default function MenuLateral({ contraido, abiertoMovil, onCerrarMovil }) {
  const { data: sesion } = useSesion()
  const grupos = gruposVisibles(sesion)
  const nombre = sesion ? sesion.empresa.nombreComercial || sesion.empresa.razonSocial : 'BrangCol'
  const logo = sesion ? sesion.logo : null
  const ancho = contraido ? 'md:w-16' : 'md:w-64'
  const posicion = abiertoMovil ? 'translate-x-0' : '-translate-x-full'

  return (
    <>
      {abiertoMovil && <button type="button" aria-label="Cerrar menú" className="fixed inset-0 z-30 md:hidden" onClick={onCerrarMovil} />}
      <aside
        className={
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-marca text-blanco shadow-xl transition-all duration-200 ' + 'md:static md:translate-x-0 md:shadow-none ' + ancho + ' ' + posicion
        }
      >
        <div className={'flex h-16 shrink-0 items-center gap-3 border-b border-blanco/10 ' + (contraido ? 'px-4 md:justify-center md:px-0' : 'px-5')}>
          <Logo fondo="oscuro" className={'h-7 w-auto ' + (contraido ? 'md:hidden' : '')} />
          {contraido && <Isotipo fondo="oscuro" className="hidden h-8 w-auto md:block" />}
          <button type="button" onClick={onCerrarMovil} className="ml-auto p-1 text-blanco/65 hover:bg-blanco/10 hover:text-blanco md:hidden" aria-label="Cerrar menú">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className={'flex shrink-0 items-center gap-3 border-b border-blanco/10 px-5 py-3 ' + (contraido ? 'md:hidden' : '')}>
          {logo ? (
            <img src={RUTA_API + '/archivos/' + logo} alt="Logo" className="h-8 w-8 shrink-0 bg-lienzo object-contain" />
          ) : (
            <span className="flex h-8 w-8 shrink-0 items-center justify-center bg-blanco/10 text-sm font-semibold text-turquesa">{nombre[0]}</span>
          )}
          <span className="min-w-0 leading-tight">
            <span className="block text-xs text-blanco/45">Empresa</span>
            <span className="block truncate text-sm font-medium text-blanco" title={nombre}>
              {nombre}
            </span>
          </span>
        </div>

        <nav className={'barra-lateral flex-1 py-2 ' + (contraido ? 'md:overflow-visible' : 'overflow-y-auto')}>
          {grupos.map((grupo) =>
            contraido ? (
              <div key={grupo.grupo}>
                <div className="hidden md:block">
                  <GrupoContraido grupo={grupo} />
                </div>
                <div className="md:hidden">
                  <GrupoMenu grupo={grupo} onNavegar={onCerrarMovil} />
                </div>
              </div>
            ) : (
              <GrupoMenu key={grupo.grupo} grupo={grupo} onNavegar={onCerrarMovil} />
            ),
          )}
        </nav>
        <CerrarSesion contraido={contraido} />
      </aside>
    </>
  )
}
