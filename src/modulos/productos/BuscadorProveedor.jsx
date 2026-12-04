import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { tercerosApi } from '../terceros/api'

// Busca entre los terceros registrados como proveedores
export default function BuscadorProveedor({ excluir, onElegir }) {
  const [texto, setTexto] = useState('')
  const busqueda = useDemora(texto.trim())
  const resultados = useQuery({
    queryKey: ['terceros', 'proveedores', busqueda],
    queryFn: () => tercerosApi.buscar({ texto: busqueda, rol: 'PROVEEDORES', soloDeben: false, pagina: 0 }),
    enabled: busqueda.length >= 2,
  })
  const lista = resultados.data ? resultados.data.content.filter((t) => !excluir.includes(t.codigo)) : []

  return (
    <div className="relative">
      <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
      <input
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        placeholder="Buscar proveedor por nombre o NIT"
        className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento"
      />
      {busqueda.length >= 2 && resultados.data && (
        <ul className="absolute top-full right-0 left-0 z-20 max-h-60 overflow-y-auto border border-tinta/10 bg-lienzo shadow-md">
          {lista.length === 0 && <li className="px-3 py-2 text-sm text-tinta/55">No hay proveedores con ese nombre</li>}
          {lista.map((t) => (
            <li key={t.codigo}>
              <button
                type="button"
                onClick={() => {
                  onElegir(t)
                  setTexto('')
                }}
                className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-tinta/5"
              >
                <span>{t.nombre}</span>
                <span className="text-xs text-tinta/55">{t.documento}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
