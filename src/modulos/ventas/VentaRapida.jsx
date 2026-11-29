import { useCallback, useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { pesos } from '../../config/formato'
import { empresaApi } from '../empresa/api'
import { productosApi } from '../productos/api'
import { tesoreriaApi } from '../tesoreria/api'
import { ventasApi } from './api'
import { numero, resolverPagos, sumaPagos, totales } from './calculos'
import ClienteVenta from './ClienteVenta'
import { abrirImpresion } from './imprimir'
import LineasVenta from './LineasVenta'
import { pagoInicial } from './pagos'
import PagosVenta from './PagosVenta'
import { autorizacionDe, lineasAPeticion, pagosAPeticion } from './peticion'
import TotalesVenta from './TotalesVenta'

// Venta de mostrador: buscar o leer el codigo, cobrar con F9 e imprimir la tirilla
export default function VentaRapida() {
  const cajas = useQuery({ queryKey: ['turno', 'cajas'], queryFn: tesoreriaApi.cajasDeVenta })
  if (cajas.isPending) {
    return <Cargando />
  }
  if (cajas.isError) {
    return <Alerta>{cajas.error.message}</Alerta>
  }
  const miTurno = cajas.data.find((c) => c.turno && c.esMio)
  if (!miTurno) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-3 border border-borde bg-superficie p-6">
        <p className="font-semibold">Abra su turno de caja para vender</p>
        <p className="text-sm text-suave">El efectivo de cada venta queda en la caja de su turno. Al cerrar el turno se cuenta el dinero.</p>
        <Link to="/turno" className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-sobre-marca hover:bg-marca-hover">
          <i className="bi bi-cash-coin" /> Abrir turno
        </Link>
      </div>
    )
  }
  return <Mostrador caja={miTurno.nombre} />
}

function Mostrador({ caja }) {
  const consultas = useQueryClient()
  const impuestos = useQuery({ queryKey: ['impuestos'], queryFn: productosApi.impuestos, staleTime: 5 * 60 * 1000 })
  const documentos = useQuery({ queryKey: ['documentos'], queryFn: empresaApi.documentos, staleTime: 5 * 60 * 1000 })
  const buscador = useRef(null)
  const [lineas, setLineas] = useState([])
  const [cliente, setCliente] = useState(null)
  const [pagos, setPagos] = useState(() => [pagoInicial()])
  const [recibido, setRecibido] = useState('')
  const [vendida, setVendida] = useState(null)
  const suma = totales(lineas)
  const resueltos = resolverPagos(pagos, suma.total)
  const cuadra = Math.abs(sumaPagos(resueltos) - suma.total) < 0.01
  const sinCantidad = lineas.some((l) => numero(l.cantidad) <= 0 || (l.libre && (!l.nombre.trim() || l.precio === '')))

  const vender = useMutation({
    mutationFn: () =>
      ventasApi.registrar({
        clase: 'COMPROBANTE_POS',
        cliente: cliente ? cliente.codigo : null,
        lineas: lineasAPeticion(lineas),
        autorizacion: autorizacionDe(lineas),
        pagos: pagosAPeticion(resueltos),
      }),
    onSuccess: (venta) => {
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      setVendida({ venta, cambio: numero(recibido) > 0 ? numero(recibido) - efectivoDe(resueltos, consultas) : 0 })
    },
  })
  const puedeCobrar = lineas.length > 0 && cuadra && !sinCantidad && !vender.isPending

  const nueva = useCallback(() => {
    setLineas([])
    setCliente(null)
    setPagos([pagoInicial(consultas.getQueryData(['medios']))])
    setRecibido('')
    setVendida(null)
    vender.reset()
    setTimeout(() => buscador.current && buscador.current.focus(), 0)
  }, [consultas, vender])

  useEffect(() => {
    function teclas(evento) {
      if (evento.key === 'F2') {
        evento.preventDefault()
        if (buscador.current) {
          buscador.current.focus()
        }
      }
      if (evento.key === 'F9') {
        evento.preventDefault()
        if (vendida) {
          nueva()
        } else if (puedeCobrar) {
          vender.mutate()
        }
      }
    }
    window.addEventListener('keydown', teclas)
    return () => window.removeEventListener('keydown', teclas)
  }, [puedeCobrar, vender, vendida, nueva])

  if (vendida) {
    const formato = documentos.data ? documentos.data.impresionVentaRapida : 'TIRILLA'
    return (
      <div className="flex max-w-xl flex-col gap-4 border border-borde bg-superficie p-6">
        <p className="text-sm text-suave">Venta {vendida.venta.numero} registrada</p>
        <p className="text-3xl font-semibold text-marca">{pesos(vendida.venta.total)}</p>
        {vendida.cambio > 0 && <p className="text-xl font-semibold">Cambio: {pesos(vendida.cambio)}</p>}
        <div className="flex flex-wrap gap-2">
          <Boton icono="bi-printer" onClick={() => abrirImpresion('venta', vendida.venta.codigo, formato)}>
            Imprimir
          </Boton>
          <Boton variante="secundario" icono="bi-plus-lg" onClick={nueva} autoFocus>
            Nueva venta (F9)
          </Boton>
          <Link to={'/ventas/' + vendida.venta.codigo} className="inline-flex items-center px-2 text-sm text-marca hover:underline">
            Ver la venta
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
      <section className="flex flex-col gap-3 border border-borde bg-superficie p-4 xl:col-span-2">
        <div className="flex items-center justify-between">
          <p className="font-semibold">Productos</p>
          <p className="text-xs text-suave">
            <i className="bi bi-cash-coin" /> {caja}
          </p>
        </div>
        <LineasVenta ref={buscador} lineas={lineas} impuestos={impuestos.data || []} onCambiar={setLineas} />
      </section>
      <section className="flex flex-col gap-4 self-start border border-borde bg-superficie p-4">
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Cliente</p>
          <ClienteVenta cliente={cliente} credito={false} onCambiar={setCliente} />
        </div>
        <TotalesVenta suma={suma} grande />
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Pago</p>
          <PagosVenta pagos={pagos} total={suma.total} exacto conCambio recibido={recibido} onRecibido={setRecibido} onCambiar={setPagos} />
        </div>
        {vender.isError && <Alerta>{vender.error.message}</Alerta>}
        <Boton icono="bi-check-lg" className="py-3 text-base" cargando={vender.isPending} disabled={!puedeCobrar} onClick={() => vender.mutate()}>
          Cobrar {pesos(suma.total)} (F9)
        </Boton>
      </section>
    </div>
  )
}

function efectivoDe(pagos, consultas) {
  const medios = consultas.getQueryData(['medios']) || []
  let efectivo = 0
  for (const p of pagos) {
    const medio = medios.find((m) => m.codigo === p.medio)
    if (medio && medio.esEfectivo) {
      efectivo += numero(p.valor)
    }
  }
  return efectivo
}
