import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Casilla from '../../components/ui/Casilla'
import { pesos } from '../../config/formato'
import { empresaApi } from '../empresa/api'
import { productosApi } from '../productos/api'
import { tesoreriaApi } from '../tesoreria/api'
import { ventasApi } from './api'
import { resolverPagos, sumaPagos, totales } from './calculos'
import ClienteVenta from './ClienteVenta'
import UltimaVenta from './UltimaVenta'
import VentasDelDia from './VentasDelDia'
import LineasVenta from './LineasVenta'
import { pagoInicial } from './pagos'
import PagosVenta from './PagosVenta'
import { lineasAPeticion, pagosAPeticion } from './peticion'
import TotalesVenta from './TotalesVenta'
import { numero } from '../../config/calculo'

// Venta de mostrador: buscar o leer el codigo, cobrar con F9 e imprimir la tirilla
export default function VentaRapida() {
  const cajas = useQuery({ queryKey: ['turno', 'cajas'], queryFn: tesoreriaApi.cajasDeVenta })
  if (cajas.isPending) {
    return null
  }
  if (cajas.isError) {
    return <Alerta>{cajas.error.message}</Alerta>
  }
  const miTurno = cajas.data.find((c) => c.turno && c.esMio)
  if (!miTurno) {
    return (
      <div className="flex max-w-xl flex-col items-start gap-3 border border-tinta/10 bg-lienzo p-6">
        <p className="font-semibold">Abra su turno de caja para vender</p>
        <p className="text-sm text-tinta/55">El efectivo de cada venta queda en la caja de su turno. Al cerrar el turno se cuenta el dinero.</p>
        <Link to="/turno" className="inline-flex items-center gap-2 bg-marca px-4 py-2 text-sm font-medium text-blanco hover:bg-morado">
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
  // Pago parcial: solo con un cliente elegido; lo que falta queda debiendo (la base no le fia al consumidor final)
  const [parcial, setParcial] = useState(false)
  const [pagos, setPagos] = useState(() => [pagoInicial()])
  const [recibido, setRecibido] = useState('')
  const [ultima, setUltima] = useState(null)
  const suma = totales(lineas)
  const resueltos = resolverPagos(pagos, suma.total)
  const cuadra = Math.abs(sumaPagos(resueltos) - suma.total) < 0.01
  const sinCantidad = lineas.some((l) => numero(l.cantidad) <= 0 || (l.libre && (!l.nombre.trim() || l.precio === '')))

  const vender = useMutation({
    mutationFn: () =>
      ventasApi.registrar({
        clase: 'COMPROBANTE_POS',
        formaPago: parcial ? 'CREDITO' : 'CONTADO',
        cliente: cliente ? cliente.codigo : null,
        lineas: lineasAPeticion(lineas),
        pagos: pagosAPeticion(resueltos),
      }),
    onSuccess: (venta) => {
      consultas.invalidateQueries({ queryKey: ['ventas'] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['existencias'] })
      setUltima({ venta, cambio: numero(recibido) > 0 ? numero(recibido) - efectivoDe(resueltos, consultas) : 0 })
      limpiar()
    },
  })
  const pagosValidos = parcial ? sumaPagos(resueltos) <= suma.total : cuadra
  const puedeCobrar = lineas.length > 0 && pagosValidos && !sinCantidad && !vender.isPending

  // Despues de cobrar el mostrador queda vacio y listo para la siguiente venta
  function limpiar() {
    setLineas([])
    setCliente(null)
    setParcial(false)
    setPagos([pagoInicial(consultas.getQueryData(['medios']))])
    setRecibido('')
    setTimeout(() => buscador.current && buscador.current.focus(), 0)
  }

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
        if (puedeCobrar) {
          vender.mutate()
        }
      }
    }
    window.addEventListener('keydown', teclas)
    return () => window.removeEventListener('keydown', teclas)
  }, [puedeCobrar, vender])

  const formato = documentos.data ? documentos.data.impresionVentaRapida : 'TIRILLA'

  return (
    <div className="flex flex-col gap-4">
      {ultima && <UltimaVenta venta={ultima.venta} cambio={ultima.cambio} formato={formato} onCerrar={() => setUltima(null)} />}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <section className="flex flex-col gap-3 caja xl:col-span-2">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Productos</p>
            <p className="text-xs text-tinta/55">
              <i className="bi bi-cash-coin" /> {caja}
            </p>
          </div>
          <LineasVenta ref={buscador} lineas={lineas} impuestos={impuestos.data || []} onCambiar={setLineas} />
        </section>
        <section className="flex flex-col gap-4 self-start caja">
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Cliente</p>
            <ClienteVenta
              cliente={cliente}
              credito={false}
              onCambiar={(c) => {
                setCliente(c)
                if (!c) {
                  setParcial(false)
                }
              }}
            />
          </div>
          <TotalesVenta suma={suma} grande />
          <div className="flex flex-col gap-2">
            <p className="font-semibold">Pago</p>
            <PagosVenta pagos={pagos} total={suma.total} exacto={!parcial} conCambio recibido={recibido} onRecibido={setRecibido} onCambiar={setPagos} />
            {cliente && <Casilla etiqueta="Paga solo una parte" ayuda={'Lo que falta queda debiendo a nombre de ' + cliente.nombre} checked={parcial} onChange={(e) => setParcial(e.target.checked)} />}
            {parcial && sumaPagos(resueltos) < suma.total && <p className="text-sm font-semibold text-acento">Queda debiendo {pesos(suma.total - sumaPagos(resueltos))}</p>}
          </div>
          {vender.isError && <Alerta>{vender.error.message}</Alerta>}
          <Boton icono="bi-check-lg" className="py-3 text-base" cargando={vender.isPending} disabled={!puedeCobrar} onClick={() => vender.mutate()}>
            Cobrar {pesos(suma.total)} (F9)
          </Boton>
        </section>
      </div>
      <VentasDelDia />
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
