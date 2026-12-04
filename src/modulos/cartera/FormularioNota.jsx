import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Casilla from '../../components/ui/Casilla'
import { cantidad, pesos } from '../../config/formato'
import { productosApi } from '../productos/api'
import { numero, redondear } from '../ventas/calculos'
import { ventasApi } from '../ventas/api'
import Seccion from '../ventas/Seccion'
import { carteraApi } from './api'
import { CONCEPTOS_CREDITO, CONCEPTOS_DEBITO } from './textos'

const CLASE = 'border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

// Nota credito (baja lo que debe el cliente o devuelve productos) o debito (sube lo que debe)
export default function FormularioNota() {
  const { codigo } = useParams()
  const [parametros] = useSearchParams()
  const tipo = parametros.get('tipo') === 'DEBITO' ? 'DEBITO' : 'CREDITO'
  const venta = useQuery({ queryKey: ['venta', codigo], queryFn: () => ventasApi.obtener(codigo) })
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  if (venta.isPending || impuestos.isPending) {
    return <Cargando />
  }
  if (venta.isError) {
    return <Alerta>{venta.error.message}</Alerta>
  }
  return <Formulario venta={venta.data} tipo={tipo} impuestos={impuestos.data || []} />
}

function Formulario({ venta, tipo, impuestos }) {
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const credito = tipo === 'CREDITO'
  const conceptos = credito ? CONCEPTOS_CREDITO : CONCEPTOS_DEBITO
  const [concepto, setConcepto] = useState(credito ? 3 : 1)
  const [motivo, setMotivo] = useState('')
  const [devuelve, setDevuelve] = useState(false)
  const [elegidas, setElegidas] = useState({})
  const [libre, setLibre] = useState({ descripcion: '', valor: '', impuesto: '' })
  const porLineas = credito && (concepto === 1 || concepto === 2)

  function elegir(orden, valor) {
    setElegidas({ ...elegidas, [orden]: valor })
  }

  let total = 0
  const lineas = []
  if (porLineas) {
    for (const l of venta.lineas) {
      const cant = numero(elegidas[l.orden])
      if (cant > 0) {
        lineas.push({ facturaLinea: l.orden, cantidad: cant })
        total += (Number(l.total) * cant) / Number(l.cantidad)
      }
    }
  } else if (numero(libre.valor) > 0) {
    const impuesto = impuestos.find((i) => i.codigo === libre.impuesto)
    lineas.push({ descripcion: libre.descripcion, valor: numero(libre.valor), impuesto: libre.impuesto || null })
    total = numero(libre.valor) * (1 + (impuesto ? Number(impuesto.tarifa) : 0) / 100)
  }
  total = redondear(total)

  const registrar = useMutation({
    mutationFn: () => carteraApi.registrarNota(venta.codigo, { tipo, concepto, motivo, devuelveInventario: porLineas && devuelve, lineas }),
    onSuccess: (datos) => {
      consultas.setQueryData(['venta', venta.codigo], datos)
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.invalidateQueries({ queryKey: ['cartera'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      navegar('/ventas/' + venta.codigo, { replace: true })
    },
  })
  const excedida = porLineas && venta.lineas.some((l) => numero(elegidas[l.orden]) > Number(l.cantidad))
  const incompleta = lineas.length === 0 || motivo.trim().length < 5 || excedida || (!porLineas && !libre.descripcion.trim())

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <Link to={'/ventas/' + venta.codigo} className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> Volver a {venta.numero}
      </Link>
      <Alerta tipo="info">
        {credito
          ? 'La nota crédito baja lo que debe ' + venta.cliente + ' en la factura ' + venta.numero + '. Si ya estaba pagada, queda como saldo a favor.'
          : 'La nota débito sube lo que debe ' + venta.cliente + ' en la factura ' + venta.numero + '.'}
      </Alerta>

      <Seccion titulo={credito ? 'Nota crédito' : 'Nota débito'}>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            ¿Por qué?
            <select value={concepto} onChange={(e) => setConcepto(Number(e.target.value))} className={CLASE + ' px-3 py-2'}>
              {conceptos.map((c) => (
                <option key={c.valor} value={c.valor}>
                  {c.texto}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Explicación
            <input value={motivo} onChange={(e) => setMotivo(e.target.value)} maxLength={300} placeholder="Ej. El cliente devolvió una resma mojada" className={CLASE + ' px-3 py-2'} />
          </label>
        </div>
      </Seccion>

      {porLineas ? (
        <Seccion titulo="¿Qué se devuelve o se anula?" ayuda="Escriba la cantidad de cada producto, en la misma unidad en que se vendió.">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-negro/55">
              <tr>
                <th className="pb-1 font-medium">Producto o servicio</th>
                <th className="pb-1 text-right font-medium">Vendido</th>
                <th className="pb-1 text-right font-medium">Valor</th>
                <th className="pb-1 text-right font-medium">Cantidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-azul/10">
              {venta.lineas.map((l) => (
                <tr key={l.orden}>
                  <td className="py-2">{l.descripcion}</td>
                  <td className="py-2 text-right">
                    {cantidad(l.cantidad)} <span className="text-xs text-negro/55">{l.unidad.toLowerCase()}</span>
                  </td>
                  <td className="py-2 text-right">{pesos(l.total)}</td>
                  <td className="py-1.5 text-right">
                    <input type="number" min="0" max={l.cantidad} step="any" value={elegidas[l.orden] || ''} onChange={(e) => elegir(l.orden, e.target.value)} className={CLASE + ' w-24 text-right'} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Casilla
            etiqueta="Los productos vuelven al inventario"
            ayuda="Márquelo si el cliente los devolvió y están en buen estado"
            checked={devuelve}
            onChange={(e) => setDevuelve(e.target.checked)}
          />
        </Seccion>
      ) : (
        <Seccion titulo="Valor de la nota">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm font-medium md:col-span-2">
              Descripción
              <input
                value={libre.descripcion}
                onChange={(e) => setLibre({ ...libre, descripcion: e.target.value })}
                maxLength={500}
                placeholder={credito ? 'Ej. Rebaja acordada' : 'Ej. Intereses de mora'}
                className={CLASE + ' px-3 py-2'}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              Valor sin IVA
              <CampoDinero value={libre.valor} onChange={(e) => setLibre({ ...libre, valor: e.target.value })} className={CLASE + ' px-3 py-2'} />
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">
              IVA
              <select value={libre.impuesto} onChange={(e) => setLibre({ ...libre, impuesto: e.target.value })} className={CLASE + ' px-3 py-2'}>
                <option value="">Sin IVA</option>
                {impuestos.map((i) => (
                  <option key={i.codigo} value={i.codigo}>
                    {i.nombre}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </Seccion>
      )}

      <p className="text-sm">
        Valor de la nota: <span className="font-semibold">{pesos(total)}</span>
      </p>
      {excedida && <Alerta>No puede devolver más de lo que se vendió.</Alerta>}
      {registrar.isError && <Alerta>{registrar.error.message}</Alerta>}
      <div>
        <Boton icono="bi-check-lg" cargando={registrar.isPending} disabled={incompleta} onClick={() => registrar.mutate()}>
          Registrar nota {credito ? 'crédito' : 'débito'}
        </Boton>
      </div>
    </div>
  )
}
