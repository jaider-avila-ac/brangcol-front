import { catalogo } from '../../config/normalizar'
import { useState } from 'react'
import Alerta from './Alerta'
import Boton from './Boton'

// Lista simple de nombres (categorias, marcas o bodegas): agregar, renombrar y activar o desactivar
export default function ListaNombres({ titulo, items, editable, error, guardando, onCrear, onActualizar, detalle }) {
  const [nuevo, setNuevo] = useState('')
  const [editando, setEditando] = useState(null)
  const [texto, setTexto] = useState('')

  function crear(evento) {
    evento.preventDefault()
    if (nuevo.trim()) {
      onCrear(nuevo.trim())
      setNuevo('')
    }
  }

  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <h2 className="font-semibold">{titulo}</h2>
      {error && <Alerta>{error.message}</Alerta>}
      {editable && (
        <form onSubmit={crear} className="flex gap-2">
          <input
            value={nuevo}
            onChange={(e) => setNuevo(e.target.value)}
            onBlur={(e) => setNuevo(catalogo(e.target.value))}
            placeholder="Nombre"
            maxLength={80}
            className="flex-1 border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado"
          />
          <Boton type="submit" icono="bi-plus-lg" cargando={guardando}>
            Agregar
          </Boton>
        </form>
      )}
      <ul className="divide-y divide-azul/10 border border-azul/10">
        {items.length === 0 && <li className="px-3 py-3 text-sm text-negro/55">Todavía no hay registros</li>}
        {items.map((item) => (
          <li key={item.codigo} className={'flex items-center gap-2 px-3 py-2 text-sm ' + (item.activa ? '' : 'text-negro/55')}>
            {editando === item.codigo ? (
              <>
                <input
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onBlur={(e) => setTexto(catalogo(e.target.value))}
                  maxLength={80}
                  autoFocus
                  className="flex-1 border border-azul/10 bg-blanco px-2 py-1"
                />
                <button
                  type="button"
                  onClick={() => {
                    onActualizar(item.codigo, { nombre: texto, activa: item.activa })
                    setEditando(null)
                  }}
                  className="text-morado"
                >
                  Guardar
                </button>
                <button type="button" onClick={() => setEditando(null)} className="text-negro/55">
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <span className="flex-1">
                  {item.nombre}
                  {detalle && <span className="ml-2 text-xs text-negro/55">{detalle(item)}</span>}
                  {!item.activa && <span className="ml-2 text-xs">(inactiva)</span>}
                </span>
                {editable && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setEditando(item.codigo)
                        setTexto(item.nombre)
                      }}
                      className="text-morado hover:underline"
                    >
                      Renombrar
                    </button>
                    <button type="button" onClick={() => onActualizar(item.codigo, { nombre: item.nombre, activa: !item.activa })} className="text-negro/55 hover:text-negro">
                      {item.activa ? 'Desactivar' : 'Activar'}
                    </button>
                  </>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </section>
  )
}
