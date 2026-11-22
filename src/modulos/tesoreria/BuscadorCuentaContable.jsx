import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { tesoreriaApi } from './api'

// Busca una cuenta del plan de cuentas por codigo o nombre (ej. "519530" o "papeleria")
export default function BuscadorCuentaContable({ valor, nombre, onElegir }) {
  const [texto, setTexto] = useState('')
  const [abierto, setAbierto] = useState(false)
  const busqueda = useDemora(texto.trim())
  const cuentas = useQuery({
    queryKey: ['cuentas-contables', busqueda],
    queryFn: () => tesoreriaApi.cuentasContables(busqueda),
    enabled: abierto && busqueda.length >= 2,
  })

  if (valor && !abierto) {
    return (
      <div className="flex items-center gap-2 border border-borde px-3 py-2 text-sm">
        <span className="flex-1">
          {valor} · {nombre}
        </span>
        <button type="button" onClick={() => setAbierto(true)} className="text-xs text-marca hover:underline">
          Cambiar
        </button>
      </div>
    )
  }
  return (
    <div className="relative">
      <input
        value={texto}
        onChange={(e) => {
          setTexto(e.target.value)
          setAbierto(true)
        }}
        placeholder="Buscar cuenta por código o nombre"
        className="w-full border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca"
      />
      {abierto && busqueda.length >= 2 && cuentas.data && (
        <ul className="absolute top-full right-0 left-0 z-20 max-h-60 overflow-y-auto border border-borde bg-superficie shadow-md">
          {cuentas.data.length === 0 && <li className="px-3 py-2 text-sm text-suave">No hay cuentas con ese nombre</li>}
          {cuentas.data.map((c) => (
            <li key={c.codigo}>
              <button
                type="button"
                onClick={() => {
                  onElegir(c)
                  setTexto('')
                  setAbierto(false)
                }}
                className="flex w-full gap-3 px-3 py-2 text-left text-sm hover:bg-superficie-alt"
              >
                <span className="w-16 text-suave">{c.codigo}</span>
                <span>{c.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
