import { useQuery } from '@tanstack/react-query'
import { productosApi } from '../productos/api'

function factorDe(presentaciones, codigo) {
  const p = presentaciones.find((u) => u.unidad === codigo)
  return p ? Number(p.factor) : 1
}

// Unidad en que se escribe la cantidad: la base del producto o una de sus presentaciones (ej. hojas o resmas).
// La base de datos convierte a la unidad base con el factor de la presentacion.
export default function UnidadLinea({ item, unidadBase, valor, onCambiar }) {
  const producto = useQuery({ queryKey: ['producto', item], queryFn: () => productosApi.obtener(item), staleTime: 60 * 1000 })
  const presentaciones = producto.data ? producto.data.unidades : []

  if (presentaciones.length === 0) {
    return <span className="text-xs text-tinta/55">{unidadBase}</span>
  }
  return (
    <select value={valor || ''} onChange={(e) => onCambiar(e.target.value, factorDe(presentaciones, e.target.value))} className="border border-tinta/10 bg-lienzo px-1 py-1.5 text-xs">
      <option value="">{unidadBase}</option>
      {presentaciones.map((u) => (
        <option key={u.unidad} value={u.unidad}>
          {u.unidadNombre.toLowerCase()} ({Number(u.factor)} {unidadBase})
        </option>
      ))}
    </select>
  )
}
