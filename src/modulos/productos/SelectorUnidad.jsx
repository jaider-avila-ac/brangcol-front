import { useState } from 'react'
import { GRUPOS_UNIDAD, unidadesDelGrupo } from './gruposUnidad'

// Primero el grupo (unidad, largo, peso...) y luego cual exactamente; nada viene marcado
export default function SelectorUnidad({ catalogo, valor, onCambiar }) {
  const actual = (catalogo || []).find((u) => u.codigo === valor)
  const [grupo, setGrupo] = useState(actual ? actual.magnitud : null)
  const disponibles = GRUPOS_UNIDAD.filter((g) => unidadesDelGrupo(catalogo, g.magnitud).length > 0)
  const unidades = grupo ? unidadesDelGrupo(catalogo, grupo) : []

  function elegirGrupo(magnitud) {
    setGrupo(magnitud)
    const lista = unidadesDelGrupo(catalogo, magnitud)
    onCambiar(lista.length === 1 ? lista[0] : null)
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {disponibles.map((g) => (
          <button
            key={g.magnitud}
            type="button"
            onClick={() => elegirGrupo(g.magnitud)}
            className={'flex items-start gap-3 border p-3 text-left ' + (grupo === g.magnitud ? 'border-marca bg-superficie' : 'border-borde bg-superficie hover:border-marca')}
          >
            <i className={'ph-light text-2xl ' + g.icono + (grupo === g.magnitud ? ' text-marca' : ' text-suave')} />
            <span className="flex flex-col">
              <span className="text-sm font-medium">{g.texto}</span>
              <span className="text-xs text-suave">{g.ejemplo}</span>
            </span>
          </button>
        ))}
      </div>
      {unidades.length > 1 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium">¿Cuál?</p>
          <div className="flex flex-wrap gap-2">
            {unidades.map((u) => (
              <button
                key={u.codigo}
                type="button"
                onClick={() => onCambiar(u)}
                className={'border px-3 py-1.5 text-sm ' + (valor === u.codigo ? 'border-marca bg-marca text-sobre-marca' : 'border-borde bg-superficie hover:border-marca')}
              >
                {u.nombre}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
