import { useEffect, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { productosApi } from '../productos/api'
import { unidadesDe } from '../productos/unidadesMaterial'
import BuscadorProductoVenta from '../ventas/BuscadorProductoVenta'
import { inventarioApi } from './api'

const CAMPO = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

const CAUSAS = [
  ['USO', 'Se usó'],
  ['MERMA', 'Merma (pérdida normal)'],
  ['DESPERDICIO', 'Desperdicio (por un error)'],
]

function hoy() {
  const d = new Date()
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0')
}

// Anota material que salio sin venta de por medio: usado, merma o desperdicio. Con venta, es el material
// usado en esa linea. No pide precio: sale del inventario a su costo promedio.
export default function VentanaMaterial({ material: inicial, venta, onListo, onCerrar }) {
  const consultas = useQueryClient()
  const [causa, setCausa] = useState('USO')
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
        causa: venta ? 'USO' : causa,
        venta: venta ? venta.codigo : null,
        linea: venta ? venta.linea : null,
      }),
    onSuccess: (respuesta) => {
      consultas.invalidateQueries({ queryKey: ['desperdicios'] })
      consultas.invalidateQueries({ queryKey: ['material-venta'] })
      consultas.invalidateQueries({ queryKey: ['material-pendiente'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      onListo(respuesta)
    },
  })

  async function elegir(codigo) {
    setError(null)
    const p = await consultas.fetchQuery({ queryKey: ['producto', codigo], queryFn: () => productosApi.obtener(codigo), staleTime: 60 * 1000 })
    if (!p.manejaInventario) {
      setError(p.nombre + ' no lleva existencias')
      return
    }
    setMaterial(p)
    setEn(unidadesDe(p.unidad, p.unidadSimbolo)[0][0])
  }

  useEffect(() => {
    if (inicial) {
      elegir(inicial)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inicial])

  return (
    <Ventana titulo={venta ? 'Material usado en ' + venta.descripcion : 'Anotar material'} ancho="max-w-xl" onCerrar={onCerrar}>
      {(error || guardar.error) && <Alerta>{error || guardar.error.message}</Alerta>}

      {!material ? (
        !inicial && (
          <div className="flex flex-col gap-1 text-sm">
            <span className="font-medium">¿Qué material?</span>
            <BuscadorProductoVenta onElegir={elegir} />
          </div>
        )
      ) : (
        <>
          <div className="flex items-center justify-between border border-azul/10 px-3 py-2 text-sm">
            <span className="font-medium">{material.nombre}</span>
            {!inicial && (
              <button type="button" onClick={() => setMaterial(null)} className="text-xs text-morado hover:underline">
                Cambiar
              </button>
            )}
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

          {!venta && (
            <div className="flex flex-col gap-1 text-sm">
              <span className="font-medium">¿Qué pasó?</span>
              <div className="flex flex-wrap gap-4">
                {CAUSAS.map(([valor, texto]) => (
                  <label key={valor} className="flex items-center gap-2">
                    <input type="radio" name="causa" value={valor} checked={causa === valor} onChange={() => setCausa(valor)} className="accent-morado" />
                    {texto}
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-4">
            {otraFecha ? (
              <label className="flex items-center gap-2 text-sm">
                Fecha
                <input type="date" value={dia} max={hoy()} onChange={(e) => setDia(e.target.value)} className={CAMPO} />
              </label>
            ) : (
              <button type="button" onClick={() => setOtraFecha(true)} className="text-xs text-morado hover:underline">
                <i className="bi bi-calendar" /> Otra fecha
              </button>
            )}
            {!conNota && (
              <button type="button" onClick={() => setConNota(true)} className="text-xs text-morado hover:underline">
                <i className="bi bi-plus-lg" /> Agregar una nota
              </button>
            )}
          </div>
          {conNota && <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder="Ej. Tijera para el cliente" className={CAMPO} />}

          <div className="flex gap-2">
            <Boton onClick={() => guardar.mutate()} cargando={guardar.isPending} disabled={!(Number(cantidad) > 0)}>
              Anotar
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
