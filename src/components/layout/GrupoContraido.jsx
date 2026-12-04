import { NavLink, useLocation } from 'react-router'
import { rutaActiva } from '../../config/menu'

function grupoActivo(grupo, ruta) {
  return grupo.items.some((item) => (item.ruta === '/' ? ruta === '/' : ruta.startsWith(item.ruta)))
}

function claseItem(isActive) {
  const base = 'relative flex items-center px-4 py-2.5 text-sm '
  if (isActive) {
    return base + 'bg-blanco/10 font-medium text-blanco before:absolute before:inset-y-1.5 before:left-0 before:w-0.5 before:bg-turquesa'
  }
  return base + 'text-blanco/65 hover:bg-blanco/5 hover:text-blanco'
}

function claseIcono(activo) {
  return 'flex h-11 w-12 items-center justify-center text-lg ' + (activo ? 'relative bg-blanco/10 text-turquesa' : 'text-blanco/65 group-hover:bg-blanco/5 group-hover:text-blanco')
}

// Con el menu contraido solo se ve el icono; al pasar el mouse se ven las opciones al lado
export default function GrupoContraido({ grupo }) {
  const { pathname } = useLocation()
  const activo = grupoActivo(grupo, pathname)

  if (grupo.items.length === 1) {
    const item = grupo.items[0]
    return (
      <div className="group relative px-2 pb-1">
        <NavLink to={item.ruta} end={item.ruta === '/'} className={claseIcono(activo)}>
          <i className={'bi ' + grupo.icono} />
        </NavLink>
        <span className="absolute top-2 left-full z-50 ml-1 hidden bg-azul px-3 py-1.5 text-sm whitespace-nowrap text-blanco shadow-lg group-hover:block">{grupo.grupo}</span>
      </div>
    )
  }

  return (
    <div className="group relative px-2 pb-1">
      <div className={claseIcono(activo) + ' cursor-pointer'}>
        <i className={'bi ' + grupo.icono} />
      </div>
      <div className="absolute top-0 left-full z-50 hidden min-w-52 border-l border-blanco/10 bg-azul py-1 shadow-xl group-hover:block">
        <p className="px-4 py-2 text-xs font-semibold tracking-wide text-blanco/50 uppercase">{grupo.grupo}</p>
        {grupo.items.map((item) => (
          <NavLink key={item.ruta} to={item.ruta} className={() => claseItem(rutaActiva(pathname) === item.ruta)}>
            {item.texto}
          </NavLink>
        ))}
      </div>
    </div>
  )
}
