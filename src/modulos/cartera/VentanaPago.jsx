import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { fecha, pesos } from '../../config/formato'
import { numero, redondear, sumaPagos } from '../ventas/calculos'
import { nuevoPago } from '../ventas/pagos'
import PagosVenta from '../ventas/PagosVenta'
import { pagosAPeticion } from '../ventas/peticion'
import { carteraApi } from './api'

const CLASE = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'

// Reparte el valor entre las facturas en orden (las mas antiguas primero)
function repartir(valor, facturas) {
  const reparto = {}
  let restante = valor
  for (const f of facturas) {
    const aplicar = redondear(Math.min(restante, Number(f.saldo)))
    reparto[f.codigo] = aplicar > 0 ? String(aplicar) : ''
    restante = redondear(restante - Math.max(aplicar, 0))
  }
  return reparto
}

// Ventana para recibir un pago del cliente: cuanto pagó, con qué medios y a qué facturas se aplica.
// Si no se reparte a mano, se aplica a las más antiguas; lo que sobre queda como saldo a favor.
export default function VentanaPago({ cliente, facturas, anticipo, preferida, onListo, onCerrar }) {
  const pendientes = facturas.filter((f) => Number(f.saldo) > 0)
  const [pagos, setPagos] = useState(() => [nuevoPago('', false)])
  const [aMano, setAMano] = useState(Boolean(preferida))
  const [reparto, setReparto] = useState(() => (preferida ? { [preferida]: '' } : {}))
  const [observacion, setObservacion] = useState('')
  const valor = sumaPagos(pagos)
  let aplicado = 0
  for (const f of pendientes) {
    aplicado += numero(reparto[f.codigo])
  }
  aplicado = redondear(aplicado)
  const automatico = repartir(valor, pendientes)
  let automaticoTotal = 0
  for (const f of pendientes) {
    automaticoTotal += numero(automatico[f.codigo])
  }
  const usado = anticipo ? 0 : aMano ? aplicado : redondear(automaticoTotal)
  const aFavor = redondear(valor - usado)
  const excedida = pendientes.some((f) => numero(reparto[f.codigo]) > Number(f.saldo))
  const error = aMano && (aplicado > valor || excedida)

  const registrar = useMutation({
    mutationFn: () => {
      const elegidas = []
      if (!anticipo && aMano) {
        for (const f of pendientes) {
          if (numero(reparto[f.codigo]) > 0) {
            elegidas.push({ factura: f.codigo, valor: numero(reparto[f.codigo]) })
          }
        }
      }
      return carteraApi.registrarRecibo({ cliente: cliente.codigo, anticipo: Boolean(anticipo), observacion, medios: pagosAPeticion(pagos), facturas: elegidas })
    },
    onSuccess: onListo,
  })

  return (
    <Ventana titulo={(anticipo ? 'Anticipo de ' : 'Pago de ') + cliente.nombre} ancho="max-w-3xl" onCerrar={onCerrar}>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">¿Cuánto pagó y cómo?</p>
        <PagosVenta pagos={pagos} total={0} libre conCuenta onCambiar={setPagos} />
      </div>

      {anticipo ? (
        <p className="text-sm text-suave">El anticipo queda como saldo a favor del cliente para usarlo en sus próximas facturas.</p>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">¿A qué facturas se aplica?</p>
            <div className="flex border border-borde text-xs">
              <button type="button" onClick={() => setAMano(false)} className={'px-3 py-1.5 ' + (!aMano ? 'bg-marca text-sobre-marca' : '')}>
                A las más antiguas
              </button>
              <button
                type="button"
                onClick={() => {
                  setAMano(true)
                  setReparto(repartir(valor, pendientes))
                }}
                className={'px-3 py-1.5 ' + (aMano ? 'bg-marca text-sobre-marca' : '')}
              >
                Elegir cuánto a cada una
              </button>
            </div>
          </div>
          {pendientes.length === 0 ? (
            <p className="text-sm text-suave">El cliente no tiene facturas por cobrar: el pago queda como saldo a favor.</p>
          ) : (
            <div className="overflow-x-auto border border-borde">
              <table className="w-full text-sm">
                <thead className="bg-superficie-alt text-left text-xs text-suave">
                  <tr>
                    <th className="px-3 py-2 font-medium">Factura</th>
                    <th className="hidden px-3 py-2 font-medium sm:table-cell">Vence</th>
                    <th className="px-3 py-2 text-right font-medium">Debe</th>
                    <th className="px-3 py-2 text-right font-medium">Se aplica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {pendientes.map((f) => (
                    <tr key={f.codigo}>
                      <td className="px-3 py-2">{f.numero}</td>
                      <td className="hidden px-3 py-2 sm:table-cell">{fecha(f.vencimiento || f.fecha)}</td>
                      <td className="px-3 py-2 text-right">{pesos(f.saldo)}</td>
                      <td className="px-3 py-1.5 text-right">
                        {aMano ? (
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={reparto[f.codigo] || ''}
                            onChange={(e) => setReparto({ ...reparto, [f.codigo]: e.target.value })}
                            className={CLASE + ' w-32 text-right ' + (numero(reparto[f.codigo]) > Number(f.saldo) ? 'border-marca' : '')}
                          />
                        ) : (
                          <span className="text-suave">{numero(automatico[f.codigo]) > 0 ? pesos(automatico[f.codigo]) : '—'}</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <label className="flex flex-col gap-1 text-sm font-medium">
        Observación
        <input value={observacion} onChange={(e) => setObservacion(e.target.value)} maxLength={300} placeholder="Opcional" className={CLASE + ' px-3 py-2'} />
      </label>

      <dl className="grid grid-cols-2 gap-y-1 border-t border-borde pt-3 text-sm sm:max-w-sm sm:self-end">
        <dt className="text-suave">Pagó</dt>
        <dd className="text-right font-semibold">{pesos(valor)}</dd>
        {!anticipo && (
          <>
            <dt className="text-suave">A facturas</dt>
            <dd className="text-right">{pesos(usado)}</dd>
          </>
        )}
        <dt className="text-suave">Queda a favor</dt>
        <dd className="text-right">{pesos(Math.max(aFavor, 0))}</dd>
      </dl>
      {aMano && aplicado > valor && <Alerta>Lo repartido ({pesos(aplicado)}) es más de lo que pagó ({pesos(valor)}).</Alerta>}
      {aMano && excedida && <Alerta>A una factura le aplicó más de lo que debe.</Alerta>}
      {registrar.isError && <Alerta>{registrar.error.message}</Alerta>}

      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={registrar.isPending} disabled={valor <= 0 || error} onClick={() => registrar.mutate()}>
          Registrar {anticipo ? 'anticipo' : 'pago'}
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  )
}
