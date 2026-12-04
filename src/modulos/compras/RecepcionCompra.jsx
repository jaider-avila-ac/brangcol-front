import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { cantidad, fecha } from '../../config/formato'
import Anular from '../inventario/Anular'
import SelectorBodega from '../inventario/SelectorBodega'
import { hoy } from '../ventas/textos'
import { comprasApi } from './api'

const CLASE = 'border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

// La mercancia de la compra que llego a la bodega: recibir lo pendiente (todo o por partes) y ver lo recibido
export default function RecepcionCompra({ compra, bodegaInicial, puedeRecibir, onListo }) {
  const [abierta, setAbierta] = useState(false)
  const [anulando, setAnulando] = useState(null)
  const pendientes = compra.lineas.filter((l) => l.item && Number(l.recibida) < Number(l.cantidad))
  const anular = useMutation({
    mutationFn: (motivo) => comprasApi.anularRecepcion(anulando.codigo, motivo),
    onSuccess: (datos) => {
      setAnulando(null)
      onListo(datos)
    },
  })
  const faltan = compra.estado === 'CONFIRMADA' && pendientes.length > 0

  if (compra.recepciones.length === 0 && !faltan) {
    return null
  }
  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-semibold">Mercancía recibida</p>
          {faltan && <p className="text-sm font-semibold text-morado">Falta mercancía por llegar: aún no está en el inventario.</p>}
        </div>
        {faltan && puedeRecibir && (
          <Boton icono="bi-box-arrow-in-down" onClick={() => setAbierta(true)}>
            Recibir mercancía
          </Boton>
        )}
      </div>
      {compra.recepciones.length > 0 && (
        <ul className="divide-y divide-azul/10 text-sm">
          {compra.recepciones.map((r) => (
            <li key={r.codigo} className={'flex flex-wrap justify-between gap-3 py-2 ' + (r.estado === 'ANULADA' ? 'text-negro/55' : '')}>
              <span>
                <span className="font-medium">{r.numero}</span> · {fecha(r.fecha)} · {r.bodega}
                <span className="block text-xs text-negro/55">
                  {r.detalle}
                  {r.recibidoPor ? ' · Recibió ' + r.recibidoPor : ''}
                  {r.estado === 'ANULADA' ? ' · Anulada: ' + (r.motivoAnulacion || '') : ''}
                </span>
              </span>
              {r.estado === 'ACTIVA' && puedeRecibir && compra.estado === 'CONFIRMADA' && compra.devoluciones.length === 0 && (
                <button type="button" onClick={() => setAnulando(r)} className="text-xs text-morado hover:underline">
                  Anular
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {abierta && <VentanaRecibir compra={compra} pendientes={pendientes} bodegaInicial={bodegaInicial} onListo={(d) => { setAbierta(false); onListo(d) }} onCerrar={() => setAbierta(false)} />}
      {anulando && (
        <Ventana titulo={'Anular la recepción ' + anulando.numero} ancho="max-w-lg" onCerrar={() => setAnulando(null)}>
          <p className="text-sm">{anulando.detalle}</p>
          <Anular texto="Anular" ayuda="La mercancía sale de la bodega y la compra vuelve a quedar pendiente por recibir." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </Ventana>
      )}
    </section>
  )
}

function VentanaRecibir({ compra, pendientes, bodegaInicial, onListo, onCerrar }) {
  const [bodega, setBodega] = useState(bodegaInicial || '')
  const [fechaRecibo, setFechaRecibo] = useState(hoy())
  const [observacion, setObservacion] = useState('')
  const [cantidades, setCantidades] = useState(() => {
    const iniciales = {}
    for (const l of pendientes) {
      iniciales[l.orden] = String(Number(l.cantidad) - Number(l.recibida))
    }
    return iniciales
  })
  const recibir = useMutation({
    mutationFn: () =>
      comprasApi.recibir(compra.codigo, {
        bodega: bodega || null,
        fecha: fechaRecibo,
        observacion,
        lineas: pendientes.map((l) => ({ orden: l.orden, cantidad: Number(cantidades[l.orden] || 0) })),
      }),
    onSuccess: onListo,
  })
  const excedida = pendientes.some((l) => Number(cantidades[l.orden] || 0) > Number(l.cantidad) - Number(l.recibida))
  const vacia = pendientes.every((l) => !(Number(cantidades[l.orden] || 0) > 0))

  return (
    <Ventana titulo={'Recibir mercancía de la compra ' + compra.numero} onCerrar={onCerrar}>
      <p className="text-sm text-negro/55">Escriba lo que llegó. Lo que no llegue queda pendiente para otra recepción.</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <SelectorBodega id="bodega-recepcion" etiqueta="Llegó a la bodega" valor={bodega} onCambiar={setBodega} />
        <label className="flex flex-col gap-1 text-sm font-medium">
          Fecha
          <input type="date" value={fechaRecibo} max={hoy()} onChange={(e) => setFechaRecibo(e.target.value)} className={CLASE + ' px-3 py-2'} />
        </label>
      </div>
      <table className="w-full text-sm">
        <thead className="text-left text-xs text-negro/55">
          <tr>
            <th className="pb-1 font-medium">Producto</th>
            <th className="pb-1 text-right font-medium">Falta</th>
            <th className="pb-1 text-right font-medium">Llegó</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-azul/10">
          {pendientes.map((l) => (
            <tr key={l.orden}>
              <td className="py-2">{l.descripcion}</td>
              <td className="py-2 text-right whitespace-nowrap">
                {cantidad(Number(l.cantidad) - Number(l.recibida))} <span className="text-xs text-negro/55">{l.unidad.toLowerCase()}</span>
              </td>
              <td className="py-1.5 text-right">
                <input type="number" min="0" step="any" value={cantidades[l.orden] || ''} onChange={(e) => setCantidades({ ...cantidades, [l.orden]: e.target.value })} className={CLASE + ' w-24 text-right'} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <input value={observacion} onChange={(e) => setObservacion(e.target.value)} maxLength={300} placeholder="Observación (opcional)" className={CLASE + ' px-3 py-2'} />
      {excedida && <Alerta>No puede recibir más de lo que falta.</Alerta>}
      {recibir.isError && <Alerta>{recibir.error.message}</Alerta>}
      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={recibir.isPending} disabled={excedida || vacia} onClick={() => recibir.mutate()}>
          Recibir
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  )
}
