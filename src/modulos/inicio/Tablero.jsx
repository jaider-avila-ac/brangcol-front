import { useQuery } from '@tanstack/react-query'
import BarrasHorizontales from '../../components/graficas/BarrasHorizontales'
import BarrasVerticales from '../../components/graficas/BarrasVerticales'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import Panel from '../../components/ui/Panel'
import { cantidad, pesos } from '../../config/formato'
import { reportesApi } from '../reportes/api'
import Kpi from './Kpi'

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

function diaMes(fecha) {
  const d = new Date(fecha + 'T00:00:00')
  return d.getDate() + ' ' + MESES[d.getMonth()]
}

function nombreMes(fecha) {
  return MESES[new Date(fecha + 'T00:00:00').getMonth()]
}

// Cuanto crecio la ultima semana frente a la anterior
function crecimiento(semanas) {
  if (semanas.length < 2) {
    return null
  }
  const actual = Number(semanas[semanas.length - 1].total)
  const anterior = Number(semanas[semanas.length - 2].total)
  if (anterior === 0) {
    return null
  }
  return Math.round(((actual - anterior) / anterior) * 100)
}

// Tablero de inicio: hoy, la semana, el mes y el estado del negocio
export default function Tablero() {
  const tablero = useQuery({ queryKey: ['tablero'], queryFn: reportesApi.tablero, refetchInterval: 5 * 60 * 1000 })
  if (tablero.isPending) {
    return <Cargando />
  }
  if (tablero.isError) {
    return <Alerta>{tablero.error.message}</Alerta>
  }
  const t = tablero.data
  const e = t.estado
  const cambio = crecimiento(t.semanas)
  const estaSemana = t.semanas.length > 0 ? t.semanas[t.semanas.length - 1].total : 0

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi icono="bi-receipt" titulo="Vendido hoy" valor={pesos(t.vendidoHoy)} detalle={t.ventasHoy === 1 ? '1 venta' : t.ventasHoy + ' ventas'} />
        <Kpi icono="bi-wallet2" titulo="Le deben" valor={pesos(e.nosDeben)} detalle={Number(e.vencido) > 0 ? pesos(e.vencido) + ' vencido' : 'Nada vencido'} />
        <Kpi icono="bi-cash-stack" titulo="Dinero en cajas y bancos" valor={pesos(e.dinero)} />
        <Kpi icono="bi-box-seam" titulo="Productos por agotarse" valor={String(e.porAgotarse)} detalle="En el mínimo o por debajo" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Panel titulo="Ventas por semana" className="xl:col-span-2">
          <div className="-mt-2 flex flex-wrap items-baseline gap-2">
            <p className="text-sm text-negro/55">
              Esta semana <span className="text-base font-semibold text-azul">{pesos(estaSemana)}</span>
              {cambio !== null && (
                <span className={'ml-2 px-1.5 py-0.5 text-xs font-medium ' + (cambio >= 0 ? 'bg-turquesa/25 text-azul' : 'bg-morado/10 text-morado')}>
                  <i className={'bi ' + (cambio >= 0 ? 'bi-arrow-up-right' : 'bi-arrow-down-right')} /> {cambio >= 0 ? '+' : ''}
                  {cambio} %
                </span>
              )}
            </p>
          </div>
          <BarrasVerticales puntos={t.semanas.map((s) => ({ clave: s.semana, etiqueta: diaMes(s.semana), valores: [s.total] }))} series={[{ nombre: 'Vendido' }]} formato={pesos} destacarUltimo />
        </Panel>

        <Panel titulo="Estado del negocio" enlace="/reportes?ver=finanzas" textoEnlace="Resumen">
          <div className="-mt-1 flex flex-col gap-2">
            <Fila texto="Facturado este mes" valor={t.facturadoMes} />
            <Fila texto="Cobrado este mes" valor={t.cobradoMes} />
            <Fila texto="Gastos este mes" valor={t.gastadoMes} />
            {Number(t.desperdicioMes) > 0 && <Fila texto="Pérdida por merma y desperdicio este mes" valor={t.desperdicioMes} />}
            <div className="my-1 border-t border-azul/10" />
            <Fila texto="Nos deben" valor={e.nosDeben} />
            <Fila texto="Debemos a proveedores" valor={e.debemos} />
            <Fila texto="Inventario a costo" valor={e.inventario} />
            <Fila texto="Anticipos de clientes" valor={e.anticiposClientes} />
          </div>
        </Panel>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Panel titulo="Ventas frente a compras y gastos">
          <BarrasVerticales
            puntos={t.meses.map((m) => ({ clave: m.mes, etiqueta: nombreMes(m.mes), valores: [m.ventas, m.gastos] }))}
            series={[{ nombre: 'Ventas' }, { nombre: 'Compras y gastos' }]}
            formato={pesos}
          />
        </Panel>
        <Panel titulo="Gastos del mes" enlace="/reportes?ver=gastos-por-concepto">
          <BarrasHorizontales filas={t.gastos.map((g) => ({ clave: g.categoria, etiqueta: g.categoria, valor: g.total }))} formato={pesos} vacio="Todavía no hay gastos este mes" />
        </Panel>
      </div>

      <Panel titulo="Más vendidos del mes" enlace="/reportes?ver=productos-mas-vendidos" textoEnlace="Informe completo">
        <BarrasHorizontales
          filas={t.productos.map((p) => ({ clave: p.producto, etiqueta: p.producto, valor: p.ventas, detalle: cantidad(p.cantidad) + ' ' + p.unidad.toLowerCase() }))}
          formato={pesos}
          vacio="Todavía no hay ventas de productos este mes"
        />
      </Panel>
    </div>
  )
}

function Fila({ texto, valor }) {
  return (
    <div className="flex justify-between gap-3 py-0.5 text-sm">
      <span className="text-negro/55">{texto}</span>
      <span className="font-medium text-azul">{pesos(valor)}</span>
    </div>
  )
}
