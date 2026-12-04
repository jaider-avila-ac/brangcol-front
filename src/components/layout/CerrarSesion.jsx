import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { authApi } from '../../modulos/auth/api'

// Al final del menu lateral; con el menu contraido solo se ve el icono
export default function CerrarSesion({ contraido }) {
  const consultas = useQueryClient()
  const navegar = useNavigate()

  async function salir() {
    try {
      await authApi.salir()
    } finally {
      consultas.clear()
      navegar('/login', { replace: true })
    }
  }

  return (
    <div className="shrink-0 border-t border-blanco/10 p-2.5">
      <button
        type="button"
        onClick={salir}
        title="Cerrar sesión"
        className={'flex w-full items-center gap-3 px-3 py-2.5 text-sm text-blanco/65 hover:bg-blanco/5 hover:text-turquesa ' + (contraido ? 'md:justify-center md:px-0' : '')}
      >
        <i className="bi bi-box-arrow-left text-base" />
        <span className={contraido ? 'md:hidden' : ''}>Cerrar sesión</span>
      </button>
    </div>
  )
}
