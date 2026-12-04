import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { empresaApi } from './api'
import EnvolturaCampo from '../../components/ui/EnvolturaCampo'
import { campoConError } from '../../components/ui/estilosCampo'

export default function SelectorMunicipio({ id, etiqueta, valor, nombre, onCambiar, error, disabled }) {
  const [texto, setTexto] = useState(nombre || '')
  const [abierto, setAbierto] = useState(false)
  const busqueda = texto.trim()
  const resultados = useQuery({
    queryKey: ['municipios', busqueda],
    queryFn: () => empresaApi.municipios(busqueda),
    enabled: abierto && busqueda.length >= 2,
    staleTime: 10 * 60 * 1000,
  })

  function elegir(municipio) {
    setTexto(municipio.nombre + ' (' + municipio.departamento + ')')
    setAbierto(false)
    onCambiar(municipio.codigo)
  }

  return (
    <EnvolturaCampo id={id} etiqueta={etiqueta} error={error}>
      <div className="relative">
        <input
          id={id}
          value={texto}
          disabled={disabled}
          autoComplete="off"
          placeholder="Escriba para buscar"
          onChange={(evento) => {
            setTexto(evento.target.value)
            setAbierto(true)
            onCambiar('')
          }}
          onBlur={() => setTimeout(() => setAbierto(false), 150)}
          className={campoConError(error) + ' disabled:bg-tinta/5'}
        />
        {abierto && resultados.data && (
          <ul className="absolute top-full right-0 left-0 z-20 max-h-56 overflow-y-auto border border-tinta/10 bg-lienzo shadow-md">
            {resultados.data.length === 0 && <li className="px-3 py-2 text-sm text-tinta/55">Sin resultados</li>}
            {resultados.data.map((municipio) => (
              <li key={municipio.codigo}>
                <button type="button" onMouseDown={() => elegir(municipio)} className="w-full px-3 py-2 text-left text-sm hover:bg-tinta/5">
                  {municipio.nombre} <span className="text-tinta/55">({municipio.departamento})</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <input type="hidden" value={valor || ''} readOnly />
      </div>
    </EnvolturaCampo>
  )
}
