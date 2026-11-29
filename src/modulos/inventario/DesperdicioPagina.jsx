import Ayuda from '../../components/ui/Ayuda'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import Ventana from '../../components/ui/Ventana'
import { cantidad, fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from './Anular'
import { inventarioApi } from './api'
import VentanaDesperdicio from './VentanaDesperdicio'

function mesActual() {
  const hoy = new Date()
  return hoy.getFullYear() + '-' + String(hoy.getMonth() + 1).padStart(2, '0')
}

function rango(mes) {
  const [anio, numero] = mes.split('-').map(Number)
  const ultimo = new Date(anio, numero, 0).getDate()
  return {
    desde: mes + '-01',
    hasta: mes + '-' + String(ultimo).padStart(2, '0'),
  }
}

// Perdidas del mes: merma normal o desperdicio por un error. Salen del inventario a su costo
export default function DesperdicioPagina() {
  const { data: sesion } = useSesion()
  const puede = tienePermiso(sesion, 'inventario:desperdicio:gestionar')
  const [mes, setMes] = useState(mesActual())
  const [registrando, setRegistrando] = useState(false)
  const [anulando, setAnulando] = useState(null)
  const lista = useQuery({
    queryKey: ['desperdicios', mes],
    queryFn: () => inventarioApi.desperdicios(rango(mes)),
  })

  const vigentes = lista.data ? lista.data.filter((d) => d.estado === 'REGISTRADO') : []
  let merma = 0
  let desperdicio = 0
  for (const d of vigentes) {
    if (d.causa === 'MERMA') {
      merma += Number(d.costo)
    } else {
      desperdicio += Number(d.costo)
    }
  }

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      <Titulo descripcion="Pérdida normal (merma) o por un error (desperdicio). Sale del inventario a su costo.">Merma y desperdicio</Titulo>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <input type="month" value={mes} onChange={(e) => e.target.value && setMes(e.target.value)} className="border border-borde bg-superficie px-3 py-2 text-sm" />
        <div className="flex items-center gap-1">
          <Ayuda tema="merma" />
          {puede && (
            <Boton icono="bi-plus-lg" onClick={() => setRegistrando(true)}>
              Registrar pérdida
            </Boton>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Cifra titulo="Merma del mes" valor={merma} ayuda="Pérdida normal del proceso" />
        <Cifra titulo="Desperdicio del mes" valor={desperdicio} ayuda="Pérdida por un error o daño" />
      </div>

      {lista.isPending ? (
        <Cargando />
      ) : lista.isError ? (
        <Alerta>{lista.error.message}</Alerta>
      ) : lista.data.length === 0 ? (
        <p className="py-6 text-center text-sm text-suave">No hay merma ni desperdicio registrado este mes</p>
      ) : (
        <div className="overflow-x-auto border border-borde bg-superficie">
          <table className="w-full text-sm">
            <thead className="bg-superficie-alt text-left text-suave">
              <tr>
                <th className="px-3 py-2 font-medium">Fecha</th>
                <th className="px-3 py-2 font-medium">Material</th>
                <th className="px-3 py-2 font-medium">Tipo</th>
                <th className="px-3 py-2 text-right font-medium">Cantidad</th>
                <th className="px-3 py-2 text-right font-medium">%</th>
                <th className="px-3 py-2 text-right font-medium">Costo</th>
                {puede && <th className="px-3 py-2" />}
              </tr>
            </thead>
            <tbody className="divide-y divide-borde">
              {lista.data.map((d) => (
                <tr key={d.codigo} className={d.estado === 'ANULADO' ? 'text-suave line-through' : ''}>
                  <td className="px-3 py-2 whitespace-nowrap">{fecha(d.fecha)}</td>
                  <td className="px-3 py-2">
                    {d.material}
                    {d.motivo && <p className="text-xs text-suave">{d.motivo}</p>}
                  </td>
                  <td className="px-3 py-2 whitespace-nowrap">{d.causa === 'MERMA' ? 'Merma' : 'Desperdicio'}</td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">
                    {cantidad(d.cantidad)} {d.unidad.toLowerCase()}
                  </td>
                  <td className="px-3 py-2 text-right whitespace-nowrap">{d.porcentaje != null ? cantidad(d.porcentaje) + ' %' : '—'}</td>
                  <td className="px-3 py-2 text-right">{pesos(d.costo)}</td>
                  {puede && (
                    <td className="px-3 py-2 text-right">
                      {d.estado === 'REGISTRADO' && (
                        <button type="button" onClick={() => setAnulando(d)} className="text-xs text-marca hover:underline">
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

      {registrando && <VentanaDesperdicio onListo={() => setRegistrando(false)} onCerrar={() => setRegistrando(false)} />}
      {anulando && <VentanaAnular perdida={anulando} onCerrar={() => setAnulando(null)} />}
    </div>
  )
}

function Cifra({ titulo, valor, ayuda }) {
  return (
    <div className="border border-borde bg-superficie p-3">
      <p className="text-xs text-suave">{titulo}</p>
      <p className="text-lg font-semibold">{pesos(valor)}</p>
      {ayuda && <p className="text-xs text-suave">{ayuda}</p>}
    </div>
  )
}

function VentanaAnular({ perdida, onCerrar }) {
  const consultas = useQueryClient()
  const anular = useMutation({
    mutationFn: (motivo) => inventarioApi.anularDesperdicio(perdida.codigo, motivo),
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ['desperdicios'] })
      onCerrar()
    },
  })
  const nombre = perdida.causa === 'MERMA' ? 'merma' : 'desperdicio'
  return (
    <Ventana titulo={'Anular ' + nombre + ' de ' + perdida.material} ancho="max-w-lg" onCerrar={onCerrar}>
      <Anular texto="Anular" ayuda="El material vuelve al inventario." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
    </Ventana>
  )
}
