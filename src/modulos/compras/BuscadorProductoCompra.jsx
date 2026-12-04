import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { productosApi } from '../productos/api'

// Busca en el catalogo el producto que se compra
export default function BuscadorProductoCompra({ excluir, onElegir }) {
  const [texto, setTexto] = useState('')
  const busqueda = useDemora(texto.trim())
  const resultados = useQuery({
    queryKey: ['productos', 'compra', busqueda],
    queryFn: () => productosApi.buscar({ texto: busqueda, tamano: 8 }),
    enabled: busqueda.length >= 2,
  })
  const lista = resultados.data ? resultados.data.content.filter((p) => !excluir.includes(p.codigo) && p.tipo !== 'COMPUESTO') : []

  return (
    <div className="relative">
      <i className="bi bi-plus-circle absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
      <input
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        placeholder="Agregar producto: escriba su nombre, código o lea el código de barras"
        className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento"
      />
      {busqueda.length >= 2 && resultados.data && (
        <ul className="absolute top-full right-0 left-0 z-20 max-h-64 overflow-y-auto border border-tinta/10 bg-lienzo shadow-md">
          {lista.length === 0 && <li className="px-3 py-2 text-sm text-tinta/55">No hay productos con ese nombre</li>}
          {lista.map((p) => (
            <li key={p.codigo}>
              <button
                type="button"
                onClick={() => {
                  onElegir(p.codigo)
                  setTexto('')
                }}
                className="flex w-full justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-tinta/5"
              >
                <span>{p.nombre}</span>
                <span className="text-xs text-tinta/55">{p.sku}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
