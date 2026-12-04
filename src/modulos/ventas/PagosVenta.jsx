import CampoDinero from '../../components/ui/CampoDinero'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { pesos } from '../../config/formato'
import { tesoreriaApi } from '../tesoreria/api'
import { resolverPagos, sumaPagos } from './calculos'
import { nuevoPago } from './pagos'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'
import { numero, redondear } from '../../config/calculo'

// Como paga el cliente: uno o varios medios. El primero completa lo que falta.
// Libre: el valor lo pone quien registra (recibos de caja), sin total que cuadrar.
// Con efectivo se puede escribir con cuanto paga para ver el cambio (el cambio no se registra).
export default function PagosVenta({ pagos, total, exacto, libre, conCuenta, conCambio, recibido, onRecibido, onCambiar }) {
  const medios = useQuery({ queryKey: ['medios'], queryFn: tesoreriaApi.medios, staleTime: 5 * 60 * 1000 })
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas, enabled: Boolean(conCuenta), retry: false })
  const activos = (medios.data || []).filter((m) => m.activo)
  const cuentas = (cajas.data || []).filter((c) => c.activa)
  const resueltos = resolverPagos(pagos, total)
  const suma = sumaPagos(resueltos)
  let efectivo = 0
  for (const p of resueltos) {
    const medio = activos.find((m) => m.codigo === p.medio)
    if (medio && medio.esEfectivo) {
      efectivo += numero(p.valor)
    }
  }
  const cambio = redondear(numero(recibido) - efectivo)

  // Mientras cargan los medios el pago queda sin medio; al llegar se elige el efectivo
  useEffect(() => {
    if (activos.length === 0 || !pagos.some((p) => !p.medio)) {
      return
    }
    const efectivo = activos.find((m) => m.esEfectivo) || activos[0]
    const nuevos = []
    for (const p of pagos) {
      nuevos.push(p.medio ? p : { ...p, medio: efectivo.codigo })
    }
    onCambiar(nuevos)
  }, [activos, pagos, onCambiar])

  function cambiar(pago) {
    const nuevos = []
    for (const p of pagos) {
      nuevos.push(p.clave === pago.clave ? pago : p)
    }
    onCambiar(nuevos)
  }

  function agregar() {
    const otro = activos.find((m) => !m.esEfectivo) || activos[0]
    onCambiar([...pagos, nuevoPago(otro ? otro.codigo : '', false)])
  }

  return (
    <div className="flex flex-col gap-2">
      {resueltos.map((p) => {
        const medio = activos.find((m) => m.codigo === p.medio)
        return (
          <div key={p.clave} className="flex flex-wrap items-center gap-2">
            <select value={p.medio} onChange={(e) => cambiar({ ...p, medio: e.target.value })} className={CAMPO_COMPACTO + ' w-36'}>
              {activos.map((m) => (
                <option key={m.codigo} value={m.codigo}>
                  {m.nombre}
                </option>
              ))}
            </select>
            <CampoDinero value={p.valor} onChange={(e) => cambiar({ ...p, valor: e.target.value, resto: false })} className={CAMPO_COMPACTO + ' w-32'} aria-label="Valor" />
            {medio && medio.requiereReferencia && (
              <input value={p.referencia} onChange={(e) => cambiar({ ...p, referencia: e.target.value })} maxLength={60} placeholder="Referencia" className={CAMPO_COMPACTO + ' w-32'} />
            )}
            {conCuenta && cuentas.length > 0 && (
              <select value={p.cuenta} onChange={(e) => cambiar({ ...p, cuenta: e.target.value })} className={CAMPO_COMPACTO + ' w-40'} aria-label="Entra a">
                <option value="">{medio && medio.cuentaNombre ? 'A ' + medio.cuentaNombre : 'A la caja de mi turno'}</option>
                {cuentas.map((c) => (
                  <option key={c.codigo} value={c.codigo}>
                    A {c.nombre}
                  </option>
                ))}
              </select>
            )}
            {pagos.length > 1 && (
              <button type="button" onClick={() => onCambiar(pagos.filter((x) => x.clave !== p.clave))} className="px-1 text-tinta/55 hover:text-acento" aria-label="Quitar">
                <i className="bi bi-x-lg" />
              </button>
            )}
          </div>
        )
      })}
      <button type="button" onClick={agregar} className="self-start text-xs text-acento hover:underline">
        <i className="bi bi-plus-lg" /> Pagar con otro medio también
      </button>
      {!exacto && !libre && suma > total && <p className="text-xs font-semibold text-acento">El abono no puede ser mayor que el total</p>}
      {conCambio && efectivo > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-t border-tinta/10 pt-2">
          <label className="flex items-center gap-2 text-sm">
            Con cuánto paga
            <CampoDinero value={recibido} onChange={(e) => onRecibido(e.target.value)} className={CAMPO_COMPACTO + ' w-32'} />
          </label>
          {numero(recibido) > 0 && <p className={'text-sm font-semibold ' + (cambio < 0 ? 'text-acento' : '')}>{cambio < 0 ? 'Faltan ' + pesos(-cambio) : 'Cambio: ' + pesos(cambio)}</p>}
        </div>
      )}
      {exacto && Math.abs(suma - total) >= 0.01 && (
        <p className="text-xs font-semibold text-acento">
          Los pagos suman {pesos(suma)} y el total es {pesos(total)}
        </p>
      )}
    </div>
  )
}
