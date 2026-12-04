import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pesos } from '../../config/formato'
import { tesoreriaApi } from '../tesoreria/api'

const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

// Medio sugerido: efectivo para las cajas; para un banco, el medio que llega a ese banco
function medioSugerido(cuenta, medios) {
  if (!cuenta) {
    return ''
  }
  if (cuenta.tipo === 'BANCO') {
    const delBanco = medios.find((m) => m.cuenta === cuenta.codigo)
    const otro = medios.find((m) => !m.esEfectivo)
    return (delBanco || otro || medios[0] || { codigo: '' }).codigo
  }
  const efectivo = medios.find((m) => m.esEfectivo)
  return (efectivo || medios[0] || { codigo: '' }).codigo
}

// De que caja o banco sale el dinero y con que medio
export default function SalidaDinero({ valor, onCambiar }) {
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas })
  const medios = useQuery({ queryKey: ['medios'], queryFn: tesoreriaApi.medios })
  const cuentas = (cajas.data || []).filter((c) => c.activa)
  const activos = (medios.data || []).filter((m) => m.activo)
  const cuenta = cuentas.find((c) => c.codigo === valor.cuenta)
  const medio = activos.find((m) => m.codigo === valor.medio)

  useEffect(() => {
    if (valor.cuenta || cuentas.length === 0 || activos.length === 0) {
      return
    }
    const general = cuentas.find((c) => c.tipo === 'CAJA_GENERAL') || cuentas[0]
    onCambiar({ ...valor, cuenta: general.codigo, medio: medioSugerido(general, activos) })
  }, [valor, cuentas, activos, onCambiar])

  function cambiarCuenta(codigo) {
    const elegida = cuentas.find((c) => c.codigo === codigo)
    onCambiar({ ...valor, cuenta: codigo, medio: medioSugerido(elegida, activos) })
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
      <label className="flex flex-col gap-1 text-sm font-medium">
        Sale de
        <select value={valor.cuenta} onChange={(e) => cambiarCuenta(e.target.value)} className={CLASE}>
          {cuentas.map((c) => (
            <option key={c.codigo} value={c.codigo}>
              {c.nombre} ({pesos(c.saldo)})
            </option>
          ))}
        </select>
        {cuenta && cuenta.tipo === 'CAJA_POS' && !cuenta.turnoAbierto && <span className="text-xs font-semibold text-morado">Esta caja no tiene un turno abierto</span>}
      </label>
      <label className="flex flex-col gap-1 text-sm font-medium">
        Medio de pago
        <select value={valor.medio} onChange={(e) => onCambiar({ ...valor, medio: e.target.value })} className={CLASE}>
          {activos.map((m) => (
            <option key={m.codigo} value={m.codigo}>
              {m.nombre}
            </option>
          ))}
        </select>
      </label>
      {medio && medio.requiereReferencia && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Número de referencia
          <input value={valor.referencia} onChange={(e) => onCambiar({ ...valor, referencia: e.target.value })} maxLength={60} placeholder="Ej. comprobante de la transferencia" className={CLASE} />
        </label>
      )}
    </div>
  )
}
