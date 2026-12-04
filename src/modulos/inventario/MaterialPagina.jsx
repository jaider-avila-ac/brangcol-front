import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Ayuda from '../../components/ui/Ayuda'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import Ventana from '../../components/ui/Ventana'
import { cantidad, fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import MaterialLineaVenta from '../ventas/MaterialLineaVenta'
import { ventasApi } from '../ventas/api'
import Anular from '../../components/ui/Anular'
import { inventarioApi } from './api'
import VentanaMaterial from './VentanaMaterial'
import { mesActual, rangoDelMes } from '../../config/fechas'
import Cifra from '../../components/ui/Cifra'

const CAUSA = { USO: 'Usado', MERMA: 'Merma', DESPERDICIO: 'Desperdicio' }

// Material que sale sin venta de por medio: usado (libre o en una venta), merma o desperdicio.
// Arriba, las ventas a las que les falta anotar el material.
export default function MaterialPagina() {
  const { data: sesion } = useSesion()
  const puede = tienePermiso(sesion, 'inventario:desperdicio:gestionar')
  const [mes, setMes] = useState(mesActual())
  const [registrando, setRegistrando] = useState(false)
  const [anulando, setAnulando] = useState(null)
  const lista = useQuery({
    queryKey: ['desperdicios', mes],
    queryFn: () => inventarioApi.desperdicios(rangoDelMes(mes)),
  })

  const totales = { USO: 0, MERMA: 0, DESPERDICIO: 0 }
  for (const d of lista.data || []) {
    if (d.estado === 'REGISTRADO') {
      totales[d.causa] += Number(d.costo)
    }
  }

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Titulo descripcion="Lo que se gasta de cada material. Sale del inventario a su costo; no hay que poner precio.">Material usado</Titulo>
      <Pendientes />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} className="border border-tinta/10 bg-lienzo px-3 py-2 text-sm" />
        <div className="flex items-center gap-1">
          <Ayuda tema="material" />
          {puede && (
            <Boton icono="bi-plus-lg" onClick={() => setRegistrando(true)}>
              Anotar material
            </Boton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Cifra marco etiqueta="Usado en el mes" valor={pesos(totales.USO)} ayuda="En trabajos" />
        <Cifra marco etiqueta="Merma del mes" valor={pesos(totales.MERMA)} ayuda="Pérdida normal" />
        <Cifra marco etiqueta="Desperdicio del mes" valor={pesos(totales.DESPERDICIO)} ayuda="Pérdida por un error" />
      </div>

      {lista.isPending ? (
        <Cargando />
      ) : lista.isError ? (
        <Alerta>{lista.error.message}</Alerta>
      ) : lista.data.length === 0 ? (
        <p className="py-6 text-center text-sm text-tinta/55">No hay material anotado este mes</p>
      ) : (
        <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Material</th>
                <th>Tipo</th>
                <th className="text-right">Cantidad</th>
                <th className="text-right">Costo</th>
                {puede && <th />}
              </tr>
            </thead>
            <tbody className="divide-y divide-tinta/10">
              {lista.data.map((d) => (
                <tr key={d.codigo} className={d.estado === 'ANULADO' ? 'text-tinta/55 line-through' : ''}>
                  <td className="whitespace-nowrap">{fecha(d.fecha)}</td>
                  <td>
                    {d.material}
                    {d.venta && (
                      <p className="text-xs text-tinta/55">
                        Venta {d.venta} · {d.trabajo}
                      </p>
                    )}
                    {d.motivo && <p className="text-xs text-tinta/55">{d.motivo}</p>}
                  </td>
                  <td className="whitespace-nowrap">{CAUSA[d.causa]}</td>
                  <td className="text-right whitespace-nowrap">
                    {cantidad(d.cantidad)} {d.unidad.toLowerCase()}
                  </td>
                  <td className="text-right">{pesos(d.costo)}</td>
                  {puede && (
                    <td className="text-right">
                      {d.estado === 'REGISTRADO' && (
                        <button type="button" onClick={() => setAnulando(d)} className="text-xs text-acento hover:underline">
                          Anular
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {registrando && <VentanaMaterial onListo={() => setRegistrando(false)} onCerrar={() => setRegistrando(false)} />}
      {anulando && <VentanaAnular anotado={anulando} onCerrar={() => setAnulando(null)} />}
    </div>
  )
}

// Lineas de ventas de los ultimos dias sin material anotado
function Pendientes() {
  const pendientes = useQuery({ queryKey: ['material-pendiente'], queryFn: ventasApi.materialPendiente })
  if (!pendientes.data || pendientes.data.length === 0) {
    return null
  }
  return (
    <section className="flex flex-col gap-2 border border-l-4 border-tinta/10 border-l-acento bg-lienzo p-3">
      <p className="text-sm font-semibold text-acento">
        <i className="ph-light ph-warning-circle" /> Ventas sin material anotado ({pendientes.data.length})
      </p>
      <ul className="divide-y divide-tinta/10 text-sm">
        {pendientes.data.map((p) => (
          <li key={p.venta + '-' + p.orden} className="py-2">
            <Link to={'/ventas/' + p.venta} className="font-medium text-acento hover:underline">
              {p.numero}
            </Link>
            <span className="text-tinta/55">
              {' '}
              · {fecha(p.fecha)} · {p.cliente}
            </span>
            <p>{p.descripcion}</p>
            <MaterialLineaVenta venta={p.venta} linea={{ orden: p.orden, descripcion: p.descripcion, item: p.item }} material={{ estado: 'PENDIENTE', materiales: [] }} />
          </li>
        ))}
      </ul>
    </section>
  )
}

function VentanaAnular({ anotado, onCerrar }) {
  const consultas = useQueryClient()
  const anular = useMutation({
    mutationFn: (motivo) => inventarioApi.anularDesperdicio(anotado.codigo, motivo),
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ['desperdicios'] })
      consultas.invalidateQueries({ queryKey: ['material-venta'] })
      consultas.invalidateQueries({ queryKey: ['material-pendiente'] })
      onCerrar()
    },
  })
  return (
    <Ventana titulo={'Anular ' + CAUSA[anotado.causa].toLowerCase() + ' de ' + anotado.material} ancho="max-w-lg" onCerrar={onCerrar}>
      <Anular texto="Anular" ayuda="El material vuelve al inventario." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
    </Ventana>
  )
}
