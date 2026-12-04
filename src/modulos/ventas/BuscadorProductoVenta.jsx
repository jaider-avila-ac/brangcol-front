import { forwardRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { pesos } from '../../config/formato'
import { productosApi } from '../productos/api'

// Para vender salen solo los productos que se venden; para anotar material, los que llevan existencias
function filtro(texto, materiales) {
  return materiales ? { texto, tamano: 8, soloComponentes: true } : { texto, tamano: 8, soloVendibles: true }
}

// Busca por nombre, codigo o codigo de barras. Con Enter agrega el primero: asi funciona el lector
const BuscadorProductoVenta = forwardRef(function BuscadorProductoVenta({ onElegir, materiales = false }, referencia) {
  const consultas = useQueryClient()
  const [texto, setTexto] = useState('')
  const busqueda = useDemora(texto.trim())
  const resultados = useQuery({
    queryKey: ['productos', materiales ? 'material' : 'venta', busqueda],
    queryFn: () => productosApi.buscar(filtro(busqueda, materiales)),
    enabled: busqueda.length >= 2,
  })
  const lista = resultados.data ? resultados.data.content.filter((p) => p.activo) : []

  function elegir(codigo) {
    onElegir(codigo)
    setTexto('')
  }

  async function alPresionar(evento) {
    if (evento.key !== 'Enter') {
      return
    }
    evento.preventDefault()
    const escrito = texto.trim()
    if (escrito.length === 0) {
      return
    }
    const datos = await consultas.fetchQuery({ queryKey: ['productos', materiales ? 'material' : 'venta', escrito], queryFn: () => productosApi.buscar(filtro(escrito, materiales)) })
    const activos = datos.content.filter((p) => p.activo)
    const exacto = activos.find((p) => p.sku.toLowerCase() === escrito.toLowerCase())
    if (exacto || activos.length > 0) {
      elegir((exacto || activos[0]).codigo)
    }
  }

  return (
    <div className="relative">
      <span className="absolute top-1/2 left-3 flex -translate-y-1/2 text-tinta/55">
        <i className="bi bi-upc-scan" />
      </span>
      <input
        ref={referencia}
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={alPresionar}
        placeholder="Escriba el nombre o el código, o lea el código de barras (F2)"
        className="w-full border border-tinta/10 bg-lienzo py-2.5 pr-3 pl-9 text-sm outline-none focus:border-acento"
      />
      {busqueda.length >= 2 && resultados.data && texto.trim().length >= 2 && (
        <ul className="absolute top-full right-0 left-0 z-20 max-h-72 overflow-y-auto border border-tinta/10 bg-lienzo shadow-md">
          {lista.length === 0 && <li className="px-3 py-2 text-sm text-tinta/55">No hay productos con ese nombre</li>}
          {lista.map((p) => (
            <li key={p.codigo}>
              <button type="button" onClick={() => elegir(p.codigo)} className="flex w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-tinta/5">
                <span>
                  {p.nombre}
                  <span className="ml-2 text-xs text-tinta/55">{p.sku}</span>
                </span>
                <span className="text-right">
                  {pesos(p.precioConImpuesto)}
                  {p.existencia !== null && <span className="block text-xs text-tinta/55">Hay {Number(p.existencia)}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
})

export default BuscadorProductoVenta
