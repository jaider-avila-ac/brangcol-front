import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { useDemora } from '../../components/ui/useDemora'
import { tercerosApi } from '../terceros/api'

// A quien se le vende. Sin cliente queda a nombre del consumidor final
export default function ClienteVenta({ cliente, credito, ayuda, onCambiar }) {
  const [texto, setTexto] = useState('')
  const busqueda = useDemora(texto.trim())
  const resultados = useQuery({
    queryKey: ['terceros', 'clientes', busqueda],
    queryFn: () => tercerosApi.buscar({ texto: busqueda, rol: 'CLIENTES', soloDeben: false, pagina: 0 }),
    enabled: busqueda.length >= 2,
  })

  if (cliente) {
    return (
      <div className="flex items-center justify-between gap-3 border border-tinta/10 px-3 py-2">
        <div>
          <p className="text-sm font-medium">{cliente.nombre}</p>
          {cliente.documento && <p className="text-xs text-tinta/55">{cliente.documento}</p>}
        </div>
        <button type="button" onClick={() => onCambiar(null)} className="text-xs text-acento hover:underline">
          Cambiar
        </button>
      </div>
    )
  }
  const lista = resultados.data ? resultados.data.content : []
  return (
    <div className="flex flex-col gap-1">
      <div className="relative">
        <i className="bi bi-person absolute top-1/2 left-3 -translate-y-1/2 text-tinta/55" />
        <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar cliente por nombre o documento" className="w-full border border-tinta/10 bg-lienzo py-2 pr-3 pl-9 text-sm outline-none focus:border-acento" />
        {busqueda.length >= 2 && resultados.data && (
          <ul className="absolute top-full right-0 left-0 z-20 max-h-60 overflow-y-auto border border-tinta/10 bg-lienzo shadow-md">
            {lista.length === 0 && (
              <li className="px-3 py-2 text-sm text-tinta/55">
                No hay clientes con ese nombre.{' '}
                <Link to="/terceros/nuevo" target="_blank" className="text-acento hover:underline">
                  Crear cliente
                </Link>
              </li>
            )}
            {lista.map((t) => (
              <li key={t.codigo}>
                <button
                  type="button"
                  onClick={() => {
                    onCambiar(t)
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
      <p className={'text-xs ' + (credito ? 'font-semibold text-acento' : 'text-tinta/55')}>
        {ayuda || (credito ? 'Para vender a crédito elija el cliente.' : 'Si no lo elige, la venta queda a nombre del consumidor final.')}
      </p>
    </div>
  )
}
