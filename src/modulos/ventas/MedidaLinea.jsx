import CampoDinero from '../../components/ui/CampoDinero'
import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { cantidad, pesos } from '../../config/formato'
import { productosApi } from '../productos/api'

const CAMPO = 'border border-borde bg-superficie px-2 py-1 text-sm outline-none focus:border-marca'

function completa(m) {
  if (m.anchoFijo) {
    return Number(m.alto) > 0
  }
  return Number(m.ancho) > 0 && Number(m.alto) > 0
}

// Medidas de un producto por medida: calcula lo que se cobra y deja elegir el precio con los factores de precio
export default function MedidaLinea({ linea, onCambiar }) {
  const m = linea.medida
  const pedido = useDemora(
    completa(m) ? JSON.stringify({ item: linea.item, ancho: m.ancho === '' ? null : Number(m.ancho), alto: Number(m.alto), valorCm2: m.valorCm2 === '' ? null : Number(m.valorCm2) }) : '',
  )
  const calculo = useQuery({
    queryKey: ['calculoMedida', pedido],
    queryFn: () => productosApi.calcularMedida(JSON.parse(pedido)),
    enabled: pedido !== '',
    retry: false,
  })
  const datos = pedido !== '' ? calculo.data : null

  // La linea guarda la base como precio de referencia y el costo de la pieza. El precio sigue a la base
  // (o al factor elegido) mientras no se haya escrito a mano o venga de un documento guardado.
  useEffect(() => {
    if (!datos) {
      return
    }
    const costo = datos.costo === undefined || datos.costo === null ? null : Number(datos.costo)
    const minimo = datos.minimo === undefined || datos.minimo === null ? null : Number(datos.minimo)
    let precio = linea.precio
    if (!m.precioFijo) {
      precio = String(Number(datos.base))
      if (m.factorPrecio) {
        const elegido = datos.precios.find((p) => Number(p.factor) === m.factorPrecio)
        if (elegido) {
          precio = String(Number(elegido.precio))
        }
      }
    }
    if (
      precio !== linea.precio ||
      Number(datos.base) !== linea.referencia ||
      costo !== (m.costoPieza === undefined ? null : m.costoPieza) ||
      minimo !== (m.minimoPieza === undefined ? null : m.minimoPieza)
    ) {
      onCambiar({ ...linea, precio, referencia: Number(datos.base), medida: { ...m, costoPieza: costo, minimoPieza: minimo } })
    }
  }, [datos, m, linea, onCambiar])

  function cambiar(cambios) {
    onCambiar({ ...linea, medida: { ...m, ...cambios, precioFijo: false } })
  }

  function elegirPrecio(factorPrecio, precio) {
    onCambiar({ ...linea, precio: String(Number(precio)), medida: { ...m, factorPrecio, precioFijo: false } })
  }

  return (
    <div className="flex flex-col gap-2 bg-superficie-alt p-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1 text-xs text-suave">
          {m.anchoFijo ? 'Ancho (opcional)' : 'Ancho cm'}
          <input
            type="number"
            min="0"
            step="any"
            value={m.ancho}
            onChange={(e) => cambiar({ ancho: e.target.value })}
            placeholder={m.anchoFijo ? String(m.anchoFijo) : ''}
            className={CAMPO + ' w-28'}
          />
        </label>
        <label className="flex flex-col gap-1 text-xs text-suave">
          {m.anchoFijo ? 'Largo cm' : 'Alto cm'}
          <input type="number" min="0" step="any" value={m.alto} onChange={(e) => cambiar({ alto: e.target.value })} className={CAMPO + ' w-28'} />
        </label>
        {m.forma === 'AREA' && (
          <label className="flex flex-col gap-1 text-xs text-suave">
            Valor cm²
            <CampoDinero value={m.valorCm2} onChange={(e) => cambiar({ valorCm2: e.target.value })} placeholder={m.valorProducto === null ? '' : String(m.valorProducto)} className={CAMPO + ' w-20'} />
          </label>
        )}
      </div>

      {m.anchoFijo && <p className="text-xs text-suave">Se cobra todo el ancho: {m.anchoFijo} cm</p>}
      {calculo.isError && pedido !== '' && <p className="text-xs text-marca">{calculo.error.message}</p>}
      {datos && (
        <div className="flex flex-col gap-2 text-sm">
          {datos.formaCobro === 'AREA' && (
            <p className="text-xs text-suave">
              Se cobra {cantidad(datos.anchoCobrado)} x {cantidad(datos.largoCobrado)} cm = {cantidad(datos.areaCm2)} cm² a {Number(datos.valorCm2)} · gasta {cantidad(datos.consumo)}{' '}
              {datos.unidad.toLowerCase()} por pieza
              {datos.costo !== null && datos.costo !== undefined && ' · costo del material ' + pesos(datos.costo)}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <BotonPrecio activo={!m.factorPrecio} texto="Base" precio={datos.base} costo={datos.costo} onClick={() => elegirPrecio(null, datos.base)} />
            {datos.precios.map((p) => (
              <BotonPrecio
                key={p.factor}
                activo={m.factorPrecio === Number(p.factor)}
                texto={'x' + Number(p.factor)}
                precio={p.precio}
                costo={datos.costo}
                onClick={() => elegirPrecio(Number(p.factor), p.precio)}
              />
            ))}
          </div>
          <p className="text-xs text-suave">Elija un precio o escriba otro</p>
        </div>
      )}
    </div>
  )
}

// Cada opcion de precio; quien puede ver costos ve tambien cuanto gana
function BotonPrecio({ activo, texto, precio, costo, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={'flex flex-col items-start border px-3 py-1.5 text-left ' + (activo ? 'border-marca bg-superficie' : 'border-borde bg-superficie hover:border-marca')}
    >
      <span className="text-xs text-suave">{texto}</span>
      <span className="font-medium">{pesos(precio)}</span>
      {costo !== null && costo !== undefined && <span className="text-xs text-suave">gana {pesos(Number(precio) - Number(costo))}</span>}
    </button>
  )
}
