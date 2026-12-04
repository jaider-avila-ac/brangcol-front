import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { productosApi } from '../productos/api'
import { unidadesDe } from '../productos/unidadesMaterial'
import BuscadorProductoVenta from './BuscadorProductoVenta'
import { nuevaClave } from './lineaVenta'

const CAMPO = 'border border-azul/10 bg-blanco px-2 py-1 text-sm outline-none focus:border-morado'

function opciones(m) {
  return unidadesDe(m.unidad, m.unidadNombre)
}

// Material que gasta la linea y no sale en el documento: baja del inventario y suma al costo
export default function MaterialesLinea({ linea, onCambiar }) {
  const consultas = useQueryClient()
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState(null)
  const materiales = linea.materiales || []

  async function agregar(codigo) {
    setError(null)
    try {
      const p = await consultas.fetchQuery({ queryKey: ['producto', codigo], queryFn: () => productosApi.obtener(codigo), staleTime: 60 * 1000 })
      if (!p.manejaInventario) {
        setError(p.nombre + ' no maneja inventario')
        return
      }
      const material = { clave: nuevaClave(), item: p.codigo, nombre: p.nombre, unidad: p.unidad, unidadNombre: p.unidadSimbolo, en: '', cantidad: '', costo: Number(p.costoPromedio || 0) }
      material.en = opciones(material)[0][0]
      onCambiar({ ...linea, materiales: [...materiales, material] })
      setBuscando(false)
    } catch (e) {
      setError(e.message)
    }
  }

  function cambiar(clave, cambios) {
    onCambiar({ ...linea, materiales: materiales.map((m) => (m.clave === clave ? { ...m, ...cambios } : m)) })
  }

  return (
    <div className="flex flex-col gap-2">
      {materiales.map((m) => (
        <div key={m.clave} className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-negro/55">Gastó</span>
          <input type="number" min="0" step="any" value={m.cantidad} onChange={(e) => cambiar(m.clave, { cantidad: e.target.value })} className={CAMPO + ' w-24'} />
          <select value={m.en} onChange={(e) => cambiar(m.clave, { en: e.target.value })} className={CAMPO}>
            {opciones(m).map(([valor, texto]) => (
              <option key={valor} value={valor}>
                {texto}
              </option>
            ))}
          </select>
          <span>de {m.nombre}</span>
          <button type="button" onClick={() => onCambiar({ ...linea, materiales: materiales.filter((x) => x.clave !== m.clave) })} className="px-1 text-negro/55 hover:text-morado" aria-label="Quitar material">
            <i className="bi bi-x-lg" />
          </button>
        </div>
      ))}
      {error && <p className="text-xs text-morado">{error}</p>}
      {buscando ? (
        <div className="flex items-start gap-2">
          <div className="max-w-md flex-1">
            <BuscadorProductoVenta onElegir={agregar} />
          </div>
          <button type="button" onClick={() => setBuscando(false)} className="px-2 py-2 text-sm text-negro/55 hover:text-morado">
            Cancelar
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setBuscando(true)} className="self-start text-xs text-morado hover:underline">
          <i className="bi bi-plus-lg" /> Material usado
        </button>
      )}
    </div>
  )
}
