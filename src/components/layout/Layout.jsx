import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import Precargador from '../ui/Precargador'
import BarraSuperior from './BarraSuperior'
import MenuLateral from './MenuLateral'

const CLAVE_CONTRAIDO = 'brangcol-menu-contraido'

function contraidoGuardado() {
  try {
    return localStorage.getItem(CLAVE_CONTRAIDO) === 'si'
  } catch {
    return false
  }
}

export default function Layout() {
  const [contraido, setContraido] = useState(contraidoGuardado)
  const [abiertoMovil, setAbiertoMovil] = useState(false)

  // El desplazamiento es solo el del contenido: la pagina no se desplaza aunque el navegador
  // (una extension, por ejemplo) agregue algo debajo del programa. Las pantallas de impresion no usan este marco.
  useEffect(() => {
    const anterior = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = anterior
    }
  }, [])

  function alternarContraido() {
    const nuevo = !contraido
    setContraido(nuevo)
    try {
      localStorage.setItem(CLAVE_CONTRAIDO, nuevo ? 'si' : 'no')
    } catch {
      return
    }
  }

  function alPresionarMenu() {
    if (window.matchMedia('(min-width: 768px)').matches) {
      alternarContraido()
      return
    }
    setAbiertoMovil(true)
  }

  return (
    <div className="flex h-full overflow-hidden">
      <MenuLateral contraido={contraido} abiertoMovil={abiertoMovil} onCerrarMovil={() => setAbiertoMovil(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <BarraSuperior contraido={contraido} onMenu={alPresionarMenu} />
        <div className="relative min-h-0 flex-1">
          <main className="h-full overflow-y-auto p-4 md:p-6">
            <Outlet />
          </main>
          <Precargador />
        </div>
      </div>
    </div>
  )
}
