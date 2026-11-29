import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { pesos } from '../../config/formato'
import { comprasApi } from './api'
import SalidaDinero from './SalidaDinero'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

// Reparte el valor entre las compras, la que vence primero recibe primero
function repartir(valor, pendientes) {
  let restante = Number(valor || 0)
  const abonos = {}
  for (const p of pendientes) {
    const abono = Math.min(restante, Number(p.saldo))
    abonos[p.codigo] = abono > 0 ? String(abono) : ''
    restante -= abono
  }
  return abonos
}

// Pago a una o varias compras del proveedor, o anticipo (queda como saldo a favor)
export default function FormularioPagoProveedor({ proveedor, onListo }) {
  const consultas = useQueryClient()
  const [anticipo, setAnticipo] = useState(proveedor.pendientes.length === 0)
  const [valor, setValor] = useState('')
  const [abonos, setAbonos] = useState({})
  const [salida, setSalida] = useState({ cuenta: '', medio: '', referencia: '' })
  const [hecho, setHecho] = useState(null)
  let asignado = 0
  for (const codigo of Object.keys(abonos)) {
    asignado += Number(abonos[codigo] || 0)
  }
  const sobrante = Number(valor || 0) - asignado

  const pagar = useMutation({
    mutationFn: () => {
      const compras = []
      if (!anticipo) {
        for (const p of proveedor.pendientes) {
          if (Number(abonos[p.codigo] || 0) > 0) {
            compras.push({ compra: p.codigo, valor: Number(abonos[p.codigo]) })
          }
        }
      }
      return comprasApi.pagar({ proveedor: proveedor.codigo, valor: Number(valor), cuenta: salida.cuenta, medio: salida.medio, referencia: salida.referencia, anticipo, compras })
    },
    onSuccess: (pago) => {
      setHecho(pago)
      setValor('')
      setAbonos({})
      consultas.invalidateQueries({ queryKey: ['compras'] })
      consultas.invalidateQueries({ queryKey: ['cajas'] })
      onListo()
    },
  })

  function cambiarValor(nuevo) {
    setValor(nuevo)
    setAbonos(repartir(nuevo, proveedor.pendientes))
  }

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <p className="font-semibold">Registrar pago</p>
      {hecho && (
        <p className="text-sm">
          Pago {hecho.numero} registrado por {pesos(hecho.valor)}.
        </p>
      )}
      {pagar.isError && <Alerta>{pagar.error.message}</Alerta>}
      <div className="flex">
        {[
          [false, 'Abonar a compras'],
          [true, 'Anticipo'],
        ].map(([es, texto]) => (
          <button
            key={texto}
            type="button"
            disabled={!es && proveedor.pendientes.length === 0}
            onClick={() => setAnticipo(es)}
            className={'border px-4 py-2 text-sm disabled:text-suave ' + (anticipo === es ? 'border-marca bg-marca text-sobre-marca' : 'border-borde bg-superficie hover:bg-superficie-alt')}
          >
            {texto}
          </button>
        ))}
      </div>
      <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
        Valor
        <CampoDinero value={valor} onChange={(e) => cambiarValor(e.target.value)} className={CLASE} />
      </label>
      {!anticipo && proveedor.pendientes.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-suave">Cuánto va a cada compra (se reparte solo, la que vence primero recibe primero):</p>
          {proveedor.pendientes.map((p) => (
            <label key={p.codigo} className="flex items-center justify-between gap-3 text-sm">
              <span>
                {p.numero} <span className="text-xs text-suave">debe {pesos(p.saldo)}</span>
              </span>
              <CampoDinero value={abonos[p.codigo] || ''} onChange={(e) => setAbonos({ ...abonos, [p.codigo]: e.target.value })} className={CLASE + ' w-36'} />
            </label>
          ))}
          {sobrante > 0 && <p className="text-xs text-suave">Sobran {pesos(sobrante)}: quedan como saldo a favor con el proveedor.</p>}
        </div>
      )}
      {anticipo && <p className="text-sm text-suave">El anticipo queda como saldo a favor y se usa en las próximas compras.</p>}
      <SalidaDinero valor={salida} onCambiar={setSalida} />
      <div>
        <Boton icono="bi-check-lg" cargando={pagar.isPending} disabled={!(Number(valor) > 0) || sobrante < 0} onClick={() => pagar.mutate()}>
          Registrar pago
        </Boton>
      </div>
    </section>
  )
}
