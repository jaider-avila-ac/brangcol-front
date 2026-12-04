import { useQuery } from '@tanstack/react-query'
import { ventasApi } from './api'
import { CAMPO } from '../../components/ui/estilosCampo'

// Solo quien ve las ventas de todos puede registrar a nombre de otro vendedor
export default function SelectorVendedor({ valor, onCambiar }) {
  const vendedores = useQuery({ queryKey: ['vendedores'], queryFn: ventasApi.vendedores, staleTime: 5 * 60 * 1000 })
  const lista = vendedores.data || []
  if (lista.length <= 1) {
    return null
  }
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      Vendedor
      <select value={valor} onChange={(e) => onCambiar(e.target.value)} className={CAMPO}>
        <option value="">Yo</option>
        {lista.map((v) => (
          <option key={v.codigo} value={v.codigo}>
            {v.nombre}
          </option>
        ))}
      </select>
    </label>
  )
}
