import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import { pesos } from '../../config/formato'
import { hoy } from '../ventas/textos'
import { tesoreriaApi } from './api'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

function inicioMes() {
  return hoy().substring(0, 8) + '01'
}

// Agrupa las lineas de un sentido por categoria, de la mas grande a la mas pequena
function agrupar(lineas, sentido) {
  const grupos = []
  for (const l of lineas) {
    if (l.sentido !== sentido) {
      continue
    }
    let grupo = grupos.find((g) => g.categoria === l.categoria)
    if (!grupo) {
      grupo = { categoria: l.categoria, total: 0, conceptos: [] }
      grupos.push(grupo)
    }
    grupo.total += Number(l.valor)
    grupo.conceptos.push(l)
  }
  grupos.sort((a, b) => b.total - a.total)
  return grupos
}

// Flujo de caja: con cuanto empezo, que entro y que salio (sin traslados) y con cuanto termino
export default function FlujoCaja() {
  const [rango, setRango] = useState({ desde: inicioMes(), hasta: hoy() })
  const flujo = useQuery({ queryKey: ['flujo', rango.desde, rango.hasta], queryFn: () => tesoreriaApi.flujo(rango.desde, rango.hasta), enabled: Boolean(rango.desde && rango.hasta), placeholderData: keepPreviousData })
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas })

  return (
    <div className="flex max-w-6xl flex-col gap-4">
      <Titulo descripcion="El dinero que entró y salió en el periodo. Los traslados entre cajas y bancos no cuentan." />
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-suave">
          Desde
          <input type="date" value={rango.desde} max={rango.hasta} onChange={(e) => setRango({ ...rango, desde: e.target.value })} className={CLASE} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-suave">
          Hasta
          <input type="date" value={rango.hasta} max={hoy()} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} className={CLASE} />
        </label>
      </div>
      {flujo.isPending && <Cargando />}
      {flujo.isError && <Alerta>{flujo.error.message}</Alerta>}
      {flujo.data && <Resultado flujo={flujo.data} cajas={cajas.data || []} />}
    </div>
  )
}

function Resultado({ flujo: f, cajas }) {
  const entradas = agrupar(f.lineas, 'ENTRADA')
  const salidas = agrupar(f.lineas, 'SALIDA')
  const maximo = Math.max(Number(f.entradas), Number(f.salidas), 1)
  const r = f.resumen

  return (
    <>
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Cifra etiqueta="Tenía al empezar" valor={f.saldoInicial} />
        <Cifra etiqueta="Entró" valor={f.entradas} signo="+" />
        <Cifra etiqueta="Salió" valor={f.salidas} signo="−" />
        <Cifra etiqueta="Tiene al terminar" valor={f.saldoFinal} fuerte />
      </section>

      <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-2 border border-borde bg-superficie p-4">
          <p className="font-semibold">Ventas del periodo</p>
          <Fila texto="Facturado" valor={r.facturado} />
          <Fila texto="Cobrado (contado, abonos y anticipos)" valor={r.cobrado} />
          <Fila texto="Por cobrar hoy (todas las facturas)" valor={r.porCobrar} fuerte />
        </div>
        <div className="flex flex-col gap-2 border border-borde bg-superficie p-4">
          <p className="font-semibold">Compras y gastos del periodo</p>
          <Fila texto="Comprado" valor={r.comprado} />
          <Fila texto="Pagado (proveedores y gastos)" valor={r.pagado} />
          <Fila texto="Por pagar hoy (todas las compras)" valor={r.porPagar} fuerte />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-3 lg:grid-cols-2">
        <Bloque titulo="Entró" grupos={entradas} maximo={maximo} total={f.entradas} oscuro />
        <Bloque titulo="Salió" grupos={salidas} maximo={maximo} total={f.salidas} />
      </section>

      {cajas.length > 0 && (
        <section className="flex flex-col gap-2 border border-borde bg-superficie p-4">
          <p className="font-semibold">Dinero hoy en cada caja y banco</p>
          <ul className="divide-y divide-borde text-sm">
            {cajas
              .filter((c) => c.activa)
              .map((c) => (
                <li key={c.codigo} className="flex justify-between gap-3 py-2">
                  <span>{c.nombre}</span>
                  <span className={Number(c.saldo) < 0 ? 'font-semibold text-marca' : ''}>{pesos(c.saldo)}</span>
                </li>
              ))}
          </ul>
        </section>
      )}
    </>
  )
}

function Bloque({ titulo, grupos, maximo, total, oscuro }) {
  return (
    <div className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <div className="flex justify-between">
        <p className="font-semibold">{titulo}</p>
        <p className="font-semibold">{pesos(total)}</p>
      </div>
      {grupos.length === 0 && <p className="text-sm text-suave">Nada en este periodo</p>}
      {grupos.map((g) => (
        <div key={g.categoria} className="flex flex-col gap-1">
          <div className="flex justify-between text-sm">
            <span className="font-medium">{g.categoria}</span>
            <span>{pesos(g.total)}</span>
          </div>
          <div className="h-2 bg-superficie-alt">
            <div className={'h-2 ' + (oscuro ? 'bg-marca' : 'bg-lateral-activo')} style={{ width: Math.max((g.total / maximo) * 100, 1) + '%' }} />
          </div>
          <ul className="flex flex-col gap-0.5 pl-3 text-xs text-suave">
            {g.conceptos.map((c) => (
              <li key={c.concepto} className="flex justify-between">
                <span>{c.concepto}</span>
                <span>{pesos(c.valor)}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function Cifra({ etiqueta, valor, signo, fuerte }) {
  return (
    <div className="border border-borde bg-superficie px-4 py-3">
      <p className="text-xs text-suave">{etiqueta}</p>
      <p className={'text-xl ' + (fuerte ? 'font-semibold text-marca' : 'font-medium')}>
        {signo && Number(valor) > 0 ? signo + ' ' : ''}
        {pesos(valor)}
      </p>
    </div>
  )
}

function Fila({ texto, valor, fuerte }) {
  return (
    <div className={'flex justify-between text-sm ' + (fuerte ? 'border-t border-borde pt-2 font-semibold' : '')}>
      <span className={fuerte ? '' : 'text-suave'}>{texto}</span>
      <span>{pesos(valor)}</span>
    </div>
  )
}
