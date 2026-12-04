import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import Titulo from '../../components/ui/Titulo'
import Ventana from '../../components/ui/Ventana'
import { useDemora } from '../../components/ui/useDemora'
import { fecha, pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import Anular from '../inventario/Anular'
import { tesoreriaApi } from './api'
import VentanaMovimiento from './VentanaMovimiento'
import { hoy } from '../ventas/textos'

const TIPO = { INGRESO: 'Otro ingreso', GASTO: 'Gasto', TRASLADO: 'Traslado' }
const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

// Gastos, otros ingresos y traslados entre cajas y bancos
export default function MovimientosPagina() {
  const { data: sesion } = useSesion()
  const consultas = useQueryClient()
  const [filtro, setFiltro] = useState({ tipo: '', texto: '', desde: '', hasta: hoy() })
  const [pagina, setPagina] = useState(0)
  const [nuevo, setNuevo] = useState(null)
  const [anulando, setAnulando] = useState(null)
  const texto = useDemora(filtro.texto.trim())
  const movimientos = useQuery({
    queryKey: ['movimientos', filtro.tipo, texto, filtro.desde, filtro.hasta, pagina],
    queryFn: () => tesoreriaApi.movimientos({ ...filtro, texto, pagina }),
    placeholderData: keepPreviousData,
  })
  const anular = useMutation({
    mutationFn: (motivo) => tesoreriaApi.anularMovimiento(anulando.tipo, anulando.codigo, motivo),
    onSuccess: () => {
      refrescar()
      setAnulando(null)
    },
  })

  function refrescar() {
    consultas.invalidateQueries({ queryKey: ['movimientos'] })
    consultas.invalidateQueries({ queryKey: ['cajas'] })
    consultas.invalidateQueries({ queryKey: ['flujo'] })
  }

  function cambiar(campo, valor) {
    setFiltro({ ...filtro, [campo]: valor })
    setPagina(0)
  }

  return (
    <div className="flex flex-col gap-4">
      <Titulo descripcion="Gastos del negocio, otros ingresos y traslados entre cajas y bancos" />
      <div className="flex flex-wrap gap-2">
        {tienePermiso(sesion, 'tesoreria:egreso:gestionar') && (
          <Boton icono="bi-dash-circle" onClick={() => setNuevo('GASTO')}>
            Registrar gasto
          </Boton>
        )}
        {tienePermiso(sesion, 'tesoreria:ingreso:gestionar') && (
          <Boton variante="secundario" icono="bi-plus-circle" onClick={() => setNuevo('INGRESO')}>
            Otro ingreso
          </Boton>
        )}
        {tienePermiso(sesion, 'tesoreria:traslado:gestionar') && (
          <Boton variante="secundario" icono="bi-arrow-left-right" onClick={() => setNuevo('TRASLADO')}>
            Trasladar dinero
          </Boton>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="relative min-w-64 flex-1">
          <i className="bi bi-search absolute top-1/2 left-3 -translate-y-1/2 text-negro/55" />
          <input value={filtro.texto} onChange={(e) => cambiar('texto', e.target.value)} placeholder="Buscar por número, concepto, descripción o tercero" className={CLASE + ' w-full pl-9'} />
        </div>
        <select value={filtro.tipo} onChange={(e) => cambiar('tipo', e.target.value)} className={CLASE}>
          <option value="">Todos</option>
          <option value="GASTO">Gastos</option>
          <option value="INGRESO">Otros ingresos</option>
          <option value="TRASLADO">Traslados</option>
        </select>
        <label className="flex flex-col gap-1 text-xs text-negro/55">
          Desde
          <input type="date" value={filtro.desde} onChange={(e) => cambiar('desde', e.target.value)} className={CLASE} />
        </label>
        <label className="flex flex-col gap-1 text-xs text-negro/55">
          Hasta
          <input type="date" value={filtro.hasta} onChange={(e) => cambiar('hasta', e.target.value)} className={CLASE} />
        </label>
      </div>

      {movimientos.isPending && <Cargando />}
      {movimientos.isError && <Alerta>{movimientos.error.message}</Alerta>}
      {movimientos.data && (
        <>
          <div className="overflow-x-auto border border-azul/10 bg-blanco">
            <table className="w-full text-sm">
              <thead className="bg-azul/5 text-left text-negro/55">
                <tr>
                  <th className="px-3 py-2 font-medium">Número</th>
                  <th className="px-3 py-2 font-medium">Concepto</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
                  <th className="hidden px-3 py-2 font-medium lg:table-cell">Caja o banco</th>
                  <th className="px-3 py-2 text-right font-medium">Valor</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-azul/10">
                {movimientos.data.content.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-3 py-6 text-center text-negro/55">
                      No hay movimientos
                    </td>
                  </tr>
                )}
                {movimientos.data.content.map((m) => (
                  <tr key={m.tipo + m.codigo} className={m.estado === 'ANULADO' ? 'text-negro/55' : ''}>
                    <td className="px-3 py-2">
                      <p className="font-medium">{m.numero}</p>
                      <p className="text-xs text-negro/55">{TIPO[m.tipo]}</p>
                    </td>
                    <td className="px-3 py-2">
                      <p>{m.tipo === 'TRASLADO' ? m.cuenta : m.concepto}</p>
                      <p className="text-xs text-negro/55">
                        {[m.descripcion, m.tercero].filter(Boolean).join(' · ')}
                        {m.estado === 'ANULADO' && ' · Anulado: ' + (m.motivoAnulacion || '')}
                      </p>
                    </td>
                    <td className="hidden px-3 py-2 md:table-cell">{fecha(m.fecha)}</td>
                    <td className="hidden px-3 py-2 lg:table-cell">{m.tipo === 'TRASLADO' ? m.medio : m.cuenta + ' · ' + m.medio}</td>
                    <td className={'px-3 py-2 text-right font-medium ' + (m.estado === 'ANULADO' ? 'line-through' : '')}>
                      {m.tipo === 'GASTO' ? '−' : m.tipo === 'INGRESO' ? '+' : ''}
                      {pesos(m.valor)}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {m.estado === 'ACTIVO' && tienePermiso(sesion, m.tipo === 'GASTO' ? 'tesoreria:egreso:gestionar' : m.tipo === 'INGRESO' ? 'tesoreria:ingreso:gestionar' : 'tesoreria:traslado:gestionar') && (
                        <button type="button" onClick={() => setAnulando(m)} className="text-xs text-morado hover:underline">
                          Anular
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Paginacion pagina={pagina} totalPaginas={movimientos.data.totalPages} total={movimientos.data.totalElements} onCambiar={setPagina} />
        </>
      )}

      {nuevo && (
        <VentanaMovimiento
          tipo={nuevo}
          onListo={() => {
            refrescar()
            setNuevo(null)
          }}
          onCerrar={() => setNuevo(null)}
        />
      )}
      {anulando && (
        <Ventana titulo={'Anular ' + TIPO[anulando.tipo].toLowerCase() + ' ' + anulando.numero} ancho="max-w-lg" onCerrar={() => setAnulando(null)}>
          <p className="text-sm">
            {anulando.tipo === 'TRASLADO' ? anulando.cuenta : anulando.concepto}: {pesos(anulando.valor)}
          </p>
          <Anular texto="Anular" ayuda="El dinero vuelve a quedar como estaba en la caja o el banco." cargando={anular.isPending} error={anular.error} onAnular={(motivo) => anular.mutate(motivo)} />
        </Ventana>
      )}
    </div>
  )
}
