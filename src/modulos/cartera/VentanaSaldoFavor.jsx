import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { pesos } from '../../config/formato'
import { tesoreriaApi } from '../tesoreria/api'
import { numero } from '../ventas/calculos'
import { carteraApi } from './api'

const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

// Usar el saldo a favor en una factura o devolvérselo al cliente (sale de una caja o banco)
export default function VentanaSaldoFavor({ cliente, saldo, facturas, devolver, onListo, onCerrar }) {
  const pendientes = facturas.filter((f) => Number(f.saldo) > 0)
  const [factura, setFactura] = useState(pendientes.length > 0 ? pendientes[0].codigo : '')
  const elegida = pendientes.find((f) => f.codigo === factura)
  const sugerido = elegida ? Math.min(Number(saldo), Number(elegida.saldo)) : Number(saldo)
  const [valor, setValor] = useState(String(devolver ? Number(saldo) : sugerido))
  const [cuenta, setCuenta] = useState('')
  const [medio, setMedio] = useState('')
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas, enabled: Boolean(devolver), retry: false })
  const medios = useQuery({ queryKey: ['medios'], queryFn: tesoreriaApi.medios, enabled: Boolean(devolver) })
  const cuentas = (cajas.data || []).filter((c) => c.activa)
  const activos = (medios.data || []).filter((m) => m.activo)

  const guardar = useMutation({
    mutationFn: () =>
      devolver
        ? carteraApi.devolverSaldo(cliente.codigo, { valor: numero(valor), cuenta: cuenta || (cuentas[0] || {}).codigo, medio: medio || (activos[0] || {}).codigo })
        : carteraApi.usarSaldo(cliente.codigo, factura, numero(valor)),
    onSuccess: onListo,
  })
  const maximo = devolver ? Number(saldo) : sugerido
  const valido = numero(valor) > 0 && numero(valor) <= maximo && (devolver || factura)

  return (
    <Ventana titulo={devolver ? 'Devolver saldo a favor' : 'Usar saldo a favor'} ancho="max-w-lg" onCerrar={onCerrar}>
      <p className="text-sm text-negro/55">
        {cliente.nombre} tiene {pesos(saldo)} a favor.
      </p>
      {!devolver && (
        <label className="flex flex-col gap-1 text-sm font-medium">
          Factura
          <select
            value={factura}
            onChange={(e) => {
              setFactura(e.target.value)
              const f = pendientes.find((x) => x.codigo === e.target.value)
              setValor(String(f ? Math.min(Number(saldo), Number(f.saldo)) : ''))
            }}
            className={CLASE}
          >
            {pendientes.map((f) => (
              <option key={f.codigo} value={f.codigo}>
                {f.numero}, debe {pesos(f.saldo)}
              </option>
            ))}
          </select>
        </label>
      )}
      {devolver && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Sale de
            <select value={cuenta} onChange={(e) => setCuenta(e.target.value)} className={CLASE}>
              {cuentas.map((c) => (
                <option key={c.codigo} value={c.codigo}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Medio
            <select value={medio} onChange={(e) => setMedio(e.target.value)} className={CLASE}>
              {activos.map((m) => (
                <option key={m.codigo} value={m.codigo}>
                  {m.nombre}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}
      <label className="flex flex-col gap-1 text-sm font-medium">
        Valor
        <CampoDinero value={valor} onChange={(e) => setValor(e.target.value)} className={CLASE} />
        <span className="text-xs font-normal text-negro/55">Máximo {pesos(maximo)}</span>
      </label>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={guardar.isPending} disabled={!valido} onClick={() => guardar.mutate()}>
          {devolver ? 'Devolver' : 'Usar saldo'}
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  )
}
