import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { productosApi } from '../productos/api'
import { unidadesDe } from '../productos/unidadesMaterial'
import BuscadorProductoVenta from '../ventas/BuscadorProductoVenta'
import { inventarioApi } from './api'

const CAMPO = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

function hoy() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

// Perdida opcional: merma normal o desperdicio por un error. Se anota cuando ocurre,
// con el material y la cantidad en su unidad; la fecha y la nota solo si hacen falta.
export default function VentanaDesperdicio({ onListo, onCerrar }) {
  const consultas = useQueryClient()
  const [causa, setCausa] = useState('MERMA')
  const [material, setMaterial] = useState(null)
  const [cantidad, setCantidad] = useState('')
  const [en, setEn] = useState('')
  const [otraFecha, setOtraFecha] = useState(false)
  const [dia, setDia] = useState(hoy())
  const [conNota, setConNota] = useState(false)
  const [motivo, setMotivo] = useState('')
  const [error, setError] = useState(null)

  const guardar = useMutation({
    mutationFn: () =>
      inventarioApi.registrarDesperdicio({
        item: material.codigo,
        cantidad: Number(cantidad),
        en: en || null,
        fecha: otraFecha ? dia : null,
        motivo: motivo.trim() || null,
        causa,
      }),
    onSuccess: (respuesta) => {
      consultas.invalidateQueries({ queryKey: ['desperdicios'] })
      onListo(respuesta)
    },
  })

  async function elegir(codigo) {
    setError(null)
    const p = await consultas.fetchQuery({ queryKey: ['producto', codigo], queryFn: () => productosApi.obtener(codigo), staleTime: 60 * 1000 })
    if (!p.manejaInventario) {
      setError(p.nombre + ' no maneja inventario')
      return
    }
    setMaterial(p)
    setEn(unidadesDe(p.unidad, p.unidadSimbolo)[0][0])
  }

  return (
    <Ventana titulo="Registrar pérdida" ancho="max-w-xl" onCerrar={onCerrar}>
      {(error || guardar.error) && <Alerta>{error || guardar.error.message}</Alerta>}

      {!material ? (
        <div className="flex flex-col gap-1 text-sm">
          <span className="font-medium">¿Qué se perdió?</span>
          <BuscadorProductoVenta onElegir={elegir} />
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between border border-borde px-3 py-2 text-sm">
            <span className="font-medium">{material.nombre}</span>
            <button type="button" onClick={() => setMaterial(null)} className="text-xs text-marca hover:underline">
              Cambiar
            </button>
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-medium">¿Cuánto?</span>
            <div className="flex gap-2">
              <input type="number" min="0" step="any" value={cantidad} onChange={(e) => setCantidad(e.target.value)} autoFocus className={CAMPO + ' w-32'} />
              <select value={en} onChange={(e) => setEn(e.target.value)} className={CAMPO}>
                {unidadesDe(material.unidad, material.unidadSimbolo).map(([valor, texto]) => (
                  <option key={valor} value={valor}>
                    {texto}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1 text-sm">
            <span className="font-medium">¿Por qué?</span>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2">
                <input type="radio" name="causa" value="MERMA" checked={causa === 'MERMA'} onChange={() => setCausa('MERMA')} className="accent-marca" />
                Merma (pérdida normal)
              </label>
              <label className="flex items-center gap-2">
                <input type="radio" name="causa" value="DESPERDICIO" checked={causa === 'DESPERDICIO'} onChange={() => setCausa('DESPERDICIO')} className="accent-marca" />
                Desperdicio (por un error)
              </label>
            </div>
          </div>

          <div className="flex flex-wrap gap-4">
            {otraFecha ? (
              <label className="flex items-center gap-2 text-sm">
                Fecha
                <input type="date" value={dia} max={hoy()} onChange={(e) => setDia(e.target.value)} className={CAMPO} />
              </label>
            ) : (
              <button type="button" onClick={() => setOtraFecha(true)} className="text-xs text-marca hover:underline">
                <i className="bi bi-calendar" /> Otra fecha
              </button>
            )}
            {!conNota && (
              <button type="button" onClick={() => setConNota(true)} className="text-xs text-marca hover:underline">
                <i className="bi bi-plus-lg" /> Agregar una nota
              </button>
            )}
          </div>
          {conNota && <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder="Ej. Sobrante al cortar" className={CAMPO} />}

          <div className="flex gap-2">
            <Boton onClick={() => guardar.mutate()} cargando={guardar.isPending} disabled={!(Number(cantidad) > 0)}>
              Registrar
            </Boton>
            <Boton variante="secundario" onClick={onCerrar}>
              Cancelar
            </Boton>
          </div>
        </>
      )}
    </Ventana>
  )
}
