import { useState } from 'react'
import { aplicarTema, temaGuardado } from '../../config/tema'

export default function BotonTema() {
  const [modo, setModo] = useState(temaGuardado)
  const oscuro = modo === 'oscuro'

  function alternar() {
    const nuevo = oscuro ? 'claro' : 'oscuro'
    aplicarTema(nuevo)
    setModo(nuevo)
  }

  return (
    <button
      type="button"
      onClick={alternar}
      title={oscuro ? 'Modo claro' : 'Modo oscuro'}
      className="flex h-10 w-10 items-center justify-center text-lg text-tinta/55 hover:bg-tinta/5 hover:text-acento"
    >
      <i className={'bi ' + (oscuro ? 'bi-sun' : 'bi-moon-stars')} />
    </button>
  )
}
