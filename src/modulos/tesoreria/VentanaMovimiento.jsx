import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { pesos } from '../../config/formato'
import BuscadorProveedor from '../productos/BuscadorProveedor'
import { hoy } from '../ventas/textos'
import { tesoreriaApi } from './api'

const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

const TITULOS = { GASTO: 'Registrar gasto', INGRESO: 'Registrar otro ingreso', TRASLADO: 'Trasladar dinero' }

const AYUDAS = {
  GASTO: 'Servicios, arriendo, papelería y demás gastos del negocio. Las compras de mercancía se registran en Compras.',
  INGRESO: 'Dinero que entra y no es una venta ni un abono de un cliente: intereses, arriendos recibidos, aportes.',
  TRASLADO: 'Mover dinero entre cajas y bancos, por ejemplo consignar el efectivo. No es ingreso ni gasto.',
}

// Conceptos manuales del tipo, agrupados por su categoria
function conceptosPorCategoria(conceptos, tipo) {
  const grupos = []
  for (const c of conceptos) {
    if (c.tipo !== tipo || c.esAgrupador || c.sistema || !c.activo) {
      continue
    }
    const nombre = c.padreNombre || 'Otros'
    let grupo = grupos.find((g) => g.nombre === nombre)
    if (!grupo) {
      grupo = { nombre, conceptos: [] }
      grupos.push(grupo)
    }
    grupo.conceptos.push(c)
  }
  return grupos
}

export default function VentanaMovimiento({ tipo, onListo, onCerrar }) {
  const conceptos = useQuery({ queryKey: ['conceptos'], queryFn: tesoreriaApi.conceptos })
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas })
  const medios = useQuery({ queryKey: ['medios'], queryFn: tesoreriaApi.medios })
  const cuentas = (cajas.data || []).filter((c) => c.activa)
  const activos = (medios.data || []).filter((m) => m.activo)
  const grupos = conceptosPorCategoria(conceptos.data || [], tipo === 'GASTO' ? 'EGRESO' : 'INGRESO')
  const [datos, setDatos] = useState({ concepto: '', valor: '', cuenta: '', destino: '', medio: '', descripcion: '', fecha: hoy(), referencia: '' })
  const [proveedor, setProveedor] = useState(null)
  const cuenta = datos.cuenta || (cuentas.find((c) => c.tipo === 'CAJA_GENERAL') || cuentas[0] || {}).codigo || ''
  const destino = datos.destino || (cuentas.find((c) => c.codigo !== cuenta) || {}).codigo || ''
  const efectivo = activos.find((m) => m.esEfectivo) || activos[0] || {}
  const medio = datos.medio || efectivo.codigo || ''
  const medioElegido = activos.find((m) => m.codigo === medio)
  const concepto = datos.concepto || (grupos[0] && grupos[0].conceptos[0] ? grupos[0].conceptos[0].codigo : '')

  const guardar = useMutation({
    mutationFn: () => {
      const comunes = { valor: Number(datos.valor), medio, descripcion: datos.descripcion, fecha: datos.fecha || null }
      if (tipo === 'TRASLADO') {
        return tesoreriaApi.registrarTraslado({ ...comunes, origen: cuenta, destino })
      }
      if (tipo === 'GASTO') {
        return tesoreriaApi.registrarGasto({ ...comunes, concepto, cuenta, referencia: datos.referencia, proveedor: proveedor ? proveedor.codigo : null })
      }
      return tesoreriaApi.registrarIngreso({ ...comunes, concepto, cuenta, referencia: datos.referencia })
    },
    onSuccess: onListo,
  })

  const cambiar = (campo) => (e) => setDatos({ ...datos, [campo]: e.target.value })
  const valido = Number(datos.valor) > 0 && (tipo === 'TRASLADO' ? cuenta && destino && cuenta !== destino : concepto && cuenta && datos.descripcion.trim())

  return (
    <Ventana titulo={TITULOS[tipo]} onCerrar={onCerrar}>
      <p className="text-sm text-negro/55">{AYUDAS[tipo]}</p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {tipo !== 'TRASLADO' && (
          <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Concepto
            <select value={concepto} onChange={cambiar('concepto')} className={CLASE}>
              {grupos.map((g) => (
                <optgroup key={g.nombre} label={g.nombre}>
                  {g.conceptos.map((c) => (
                    <option key={c.codigo} value={c.codigo}>
                      {c.nombre}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Valor
          <CampoDinero value={datos.valor} onChange={cambiar('valor')} autoFocus className={CLASE} />
          {Number(datos.valor) > 0 && <span className="text-xs font-normal text-negro/55">{pesos(datos.valor)}</span>}
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Fecha
          <input type="date" value={datos.fecha} max={hoy()} onChange={cambiar('fecha')} className={CLASE} />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          {tipo === 'INGRESO' ? 'Entra a' : 'Sale de'}
          <select value={cuenta} onChange={cambiar('cuenta')} className={CLASE}>
            {cuentas.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.nombre} ({pesos(c.saldo)})
              </option>
            ))}
          </select>
        </label>
        {tipo === 'TRASLADO' && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Llega a
            <select value={destino} onChange={cambiar('destino')} className={CLASE}>
              {cuentas
                .filter((c) => c.codigo !== cuenta)
                .map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    {c.nombre}
                  </option>
                ))}
            </select>
          </label>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium">
          Medio
          <select value={medio} onChange={cambiar('medio')} className={CLASE}>
            {activos.map((m) => (
              <option key={m.codigo} value={m.codigo}>
                {m.nombre}
              </option>
            ))}
          </select>
        </label>
        {tipo !== 'TRASLADO' && medioElegido && medioElegido.requiereReferencia && (
          <label className="flex flex-col gap-1 text-sm font-medium">
            Referencia
            <input value={datos.referencia} onChange={cambiar('referencia')} maxLength={60} className={CLASE} />
          </label>
        )}
        {tipo === 'GASTO' && (
          <div className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
            Proveedor (opcional)
            {proveedor ? (
              <div className="flex items-center justify-between border border-azul/10 px-3 py-2 font-normal">
                <span>{proveedor.nombre}</span>
                <button type="button" onClick={() => setProveedor(null)} className="text-xs text-morado hover:underline">
                  Quitar
                </button>
              </div>
            ) : (
              <BuscadorProveedor excluir={[]} onElegir={setProveedor} />
            )}
          </div>
        )}
        <label className="flex flex-col gap-1 text-sm font-medium sm:col-span-2">
          {tipo === 'TRASLADO' ? 'Descripción (opcional)' : 'Descripción'}
          <input
            value={datos.descripcion}
            onChange={cambiar('descripcion')}
            maxLength={300}
            placeholder={tipo === 'GASTO' ? 'Ej. Energía de noviembre' : tipo === 'INGRESO' ? 'Ej. Intereses del CDT' : 'Ej. Consignación del efectivo'}
            className={CLASE}
          />
        </label>
      </div>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={guardar.isPending} disabled={!valido} onClick={() => guardar.mutate()}>
          Registrar
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  )
}
