import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { fecha, pesos } from '../../config/formato'
import { sumaPagos } from '../ventas/calculos'
import { nuevoPago } from '../ventas/pagos'
import PagosVenta from '../ventas/PagosVenta'
import { pagosAPeticion } from '../ventas/peticion'
import { carteraApi } from './api'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'
import { numero, redondear, repartir } from '../../config/calculo'

// Ventana para recibir un pago del cliente, de tres formas:
// - Una factura (preferida): el pago es solo para esa factura, total o parcial, nunca mas de lo que debe.
// - General: se aplica a las mas antiguas o se elige cuanto a cada una; lo que sobre queda como saldo a favor.
// - Anticipo: todo queda como saldo a favor.
export default function VentanaPago({ cliente, facturas, anticipo, preferida, onListo, onCerrar }) {
  const pendientes = facturas.filter((f) => Number(f.saldo) > 0)
  const unaFactura = preferida ? pendientes.find((f) => f.codigo === preferida) : null
  const [pagos, setPagos] = useState(() => [{ ...nuevoPago('', false), valor: unaFactura ? String(Number(unaFactura.saldo)) : '' }])
  const [aMano, setAMano] = useState(false)
  const [reparto, setReparto] = useState({})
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
  const usado = anticipo ? 0 : unaFactura ? valor : aMano ? aplicado : redondear(automaticoTotal)
  const aFavor = redondear(valor - usado)
  const excedida = pendientes.some((f) => numero(reparto[f.codigo]) > Number(f.saldo))
  const masQueLaFactura = unaFactura && valor > Number(unaFactura.saldo)
  const error = masQueLaFactura || (aMano && (aplicado > valor || excedida))

  const registrar = useMutation({
    mutationFn: () => {
      const elegidas = []
      if (unaFactura) {
        elegidas.push({ factura: unaFactura.codigo, valor })
      } else if (!anticipo && aMano) {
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
    <Ventana
      titulo={(anticipo ? 'Anticipo de ' : unaFactura ? 'Pago de la factura ' + unaFactura.numero + ' · ' : 'Pago de ') + cliente.nombre}
      ancho={unaFactura ? 'max-w-xl' : 'max-w-3xl'}
      onCerrar={onCerrar}
    >
      {unaFactura && (
        <p className="text-sm text-tinta/55">
          Debe <span className="font-semibold text-titulo">{pesos(unaFactura.saldo)}</span>. Puede pagarla completa o una parte.
        </p>
      )}
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">¿Cuánto pagó y cómo?</p>
        <PagosVenta pagos={pagos} total={0} libre conCuenta onCambiar={setPagos} />
      </div>

      {anticipo && <p className="text-sm text-tinta/55">El anticipo queda como saldo a favor del cliente para usarlo en sus próximas facturas.</p>}
      {!anticipo && !unaFactura && (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-medium">¿A qué facturas se aplica?</p>
            <div className="flex border border-tinta/10 text-xs">
              <button type="button" onClick={() => setAMano(false)} className={'px-3 py-1.5 ' + (!aMano ? 'bg-marca text-blanco' : '')}>
                A las más antiguas
              </button>
              <button
                type="button"
                onClick={() => {
                  setAMano(true)
                  setReparto(repartir(valor, pendientes))
                }}
                className={'px-3 py-1.5 ' + (aMano ? 'bg-marca text-blanco' : '')}
              >
                Elegir cuánto a cada una
              </button>
            </div>
          </div>
          {pendientes.length === 0 ? (
            <p className="text-sm text-tinta/55">El cliente no tiene facturas por cobrar: el pago queda como saldo a favor.</p>
          ) : (
            <div className="overflow-x-auto border border-tinta/10">
              <table className="w-full text-sm">
                <thead className="text-xs">
                  <tr>
                    <th>Factura</th>
                    <th className="hidden sm:table-cell">Vence</th>
                    <th className="text-right">Debe</th>
                    <th className="text-right">Se aplica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-tinta/10">
                  {pendientes.map((f) => (
                    <tr key={f.codigo}>
                      <td>{f.numero}</td>
                      <td className="hidden sm:table-cell">{fecha(f.vencimiento || f.fecha)}</td>
                      <td className="text-right">{pesos(f.saldo)}</td>
                      <td className="py-1.5 text-right">
                        {aMano ? (
                          <CampoDinero
                            value={reparto[f.codigo] || ''}
                            onChange={(e) => setReparto({ ...reparto, [f.codigo]: e.target.value })}
                            className={CAMPO_COMPACTO + ' w-32 text-right ' + (numero(reparto[f.codigo]) > Number(f.saldo) ? 'border-acento' : '')}
                          />
                        ) : (
                          <span className="text-tinta/55">{numero(automatico[f.codigo]) > 0 ? pesos(automatico[f.codigo]) : '—'}</span>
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
        <input value={observacion} onChange={(e) => setObservacion(e.target.value)} maxLength={300} placeholder="Opcional" className={CAMPO_COMPACTO + ' px-3 py-2'} />
      </label>

      <dl className="grid grid-cols-2 gap-y-1 border-t border-tinta/10 pt-3 text-sm sm:max-w-sm sm:self-end">
        <dt className="text-tinta/55">Pagó</dt>
        <dd className="text-right font-semibold">{pesos(valor)}</dd>
        {unaFactura ? (
          <>
            <dt className="text-tinta/55">Queda debiendo</dt>
            <dd className="text-right">{pesos(Math.max(redondear(Number(unaFactura.saldo) - valor), 0))}</dd>
          </>
        ) : (
          <>
            {!anticipo && (
              <>
                <dt className="text-tinta/55">A facturas</dt>
                <dd className="text-right">{pesos(usado)}</dd>
              </>
            )}
            <dt className="text-tinta/55">Queda a favor</dt>
            <dd className="text-right">{pesos(Math.max(aFavor, 0))}</dd>
          </>
        )}
      </dl>
      {aMano && aplicado > valor && (
        <Alerta>
          Lo repartido ({pesos(aplicado)}) es más de lo que pagó ({pesos(valor)}).
        </Alerta>
      )}
      {aMano && excedida && <Alerta>A una factura le aplicó más de lo que debe.</Alerta>}
      {masQueLaFactura && <Alerta>Es más de lo que debe esta factura ({pesos(unaFactura.saldo)}). Para pagar varias use Registrar pago.</Alerta>}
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
