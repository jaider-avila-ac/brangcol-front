import { useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useDemora } from '../../components/ui/useDemora'
import { cantidad, pesos } from '../../config/formato'
import { productosApi } from '../productos/api'

const CAMPO = 'border border-borde bg-superficie px-2 py-1 text-sm outline-none focus:border-marca'

function completa(m) {
  if (m.forma === 'MEDIDA_FIJA') {
    return m.ancho !== '' && m.alto !== ''
  }
  if (m.anchoRollo) {
    return Number(m.alto) > 0
  }
  return Number(m.ancho) > 0 && Number(m.alto) > 0
}

// Medidas de un producto por medida: calcula lo que se cobra y deja elegir el precio con los multiplicadores
export default function MedidaLinea({ linea, onCambiar }) {
  const m = linea.medida
  const acabados = useQuery({ queryKey: ['acabados'], queryFn: productosApi.acabados, staleTime: 60 * 1000 })
  const pedido = useDemora(
    completa(m)
      ? JSON.stringify({ item: linea.item, ancho: m.ancho === '' ? null : Number(m.ancho), alto: Number(m.alto), acabado: m.acabado || null, valorCm2: m.valorCm2 === '' ? null : Number(m.valorCm2) })
      : '',
  )
  const calculo = useQuery({
    queryKey: ['calculoMedida', pedido],
    queryFn: () => productosApi.calcularMedida(JSON.parse(pedido)),
    enabled: pedido !== '',
    retry: false,
  })
  const datos = pedido !== '' ? calculo.data : null

  // La linea guarda la base como precio de referencia y el costo de la pieza. El precio sigue a la base
  // (o al multiplicador elegido) mientras no se haya escrito a mano o venga de un documento guardado.
  useEffect(() => {
    if (!datos) {
      return
    }
    const costo = datos.costo === undefined || datos.costo === null ? null : Number(datos.costo)
    let precio = linea.precio
    if (!m.precioFijo) {
      precio = String(Number(datos.base))
      if (m.multiplicador) {
        const elegido = datos.precios.find((p) => Number(p.multiplicador) === m.multiplicador)
        if (elegido) {
          precio = String(Number(elegido.precio))
        }
      }
    }
    if (precio !== linea.precio || Number(datos.base) !== linea.referencia || costo !== (m.costoPieza === undefined ? null : m.costoPieza)) {
      onCambiar({ ...linea, precio, referencia: Number(datos.base), medida: { ...m, costoPieza: costo } })
    }
  }, [datos, m, linea, onCambiar])

  function cambiar(cambios) {
    onCambiar({ ...linea, medida: { ...m, ...cambios, precioFijo: false } })
  }

  function elegirPrecio(multiplicador, precio) {
    onCambiar({ ...linea, precio: String(Number(precio)), medida: { ...m, multiplicador, precioFijo: false } })
  }

  const lista = acabados.data ? acabados.data.filter((a) => a.activo) : []

  return (
    <div className="flex flex-col gap-2 bg-superficie-alt p-3">
      <div className="flex flex-wrap items-end gap-3">
        {m.forma === 'MEDIDA_FIJA' ? (
          <label className="flex flex-col gap-1 text-xs text-suave">
            Tamaño
            <select
              value={m.ancho === '' ? '' : m.ancho + 'x' + m.alto}
              onChange={(e) => {
                const [ancho, alto] = e.target.value === '' ? ['', ''] : e.target.value.split('x')
                cambiar({ ancho, alto })
              }}
              className={CAMPO}
            >
              <option value="">Elija el tamaño</option>
              {m.fijas.map((f) => (
                <option key={f.ancho + 'x' + f.alto} value={Number(f.ancho) + 'x' + Number(f.alto)}>
                  {Number(f.ancho)} x {Number(f.alto)} cm · {pesos(f.precio)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <>
            <label className="flex flex-col gap-1 text-xs text-suave">
              {m.anchoRollo ? 'Ancho impreso (opcional)' : 'Ancho cm'}
              <input
                type="number"
                min="0"
                step="any"
                value={m.ancho}
                onChange={(e) => cambiar({ ancho: e.target.value })}
                placeholder={m.anchoRollo ? String(m.anchoRollo) : ''}
                className={CAMPO + ' w-28'}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-suave">
              {m.anchoRollo ? 'Largo cm' : 'Alto cm'}
              <input type="number" min="0" step="any" value={m.alto} onChange={(e) => cambiar({ alto: e.target.value })} className={CAMPO + ' w-28'} />
            </label>
          </>
        )}
        {lista.length > 0 && m.forma === 'AREA' && (
          <label className="flex flex-col gap-1 text-xs text-suave">
            Acabado
            <select
              value={m.acabado}
              onChange={(e) => {
                const elegido = lista.find((a) => a.codigo === e.target.value)
                cambiar({ acabado: e.target.value, acabadoNombre: elegido ? elegido.nombre : '' })
              }}
              className={CAMPO}
            >
              <option value="">Sin acabado</option>
              {lista.map((a) => (
                <option key={a.codigo} value={a.codigo}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </label>
        )}
        {m.forma === 'AREA' && (
          <label className="flex flex-col gap-1 text-xs text-suave">
            Valor cm²
            <input
              type="number"
              min="0"
              step="any"
              value={m.valorCm2}
              onChange={(e) => cambiar({ valorCm2: e.target.value })}
              placeholder={m.valorProducto === null ? '' : String(m.valorProducto)}
              className={CAMPO + ' w-20'}
            />
          </label>
        )}
      </div>

      {m.anchoRollo && <p className="text-xs text-suave">Rollo de {m.anchoRollo} cm: se cobra el ancho completo del rollo.</p>}
      {calculo.isError && pedido !== '' && <p className="text-xs text-marca">{calculo.error.message}</p>}
      {datos && (
        <div className="flex flex-col gap-2 text-sm">
          {datos.formaCobro === 'AREA' && (
            <p className="text-xs text-suave">
              Se cobra {cantidad(datos.anchoCobrado)} x {cantidad(datos.largoCobrado)} cm = {cantidad(datos.areaCm2)} cm² a {Number(datos.valorCm2) + Number(datos.valorAcabado)} · gasta{' '}
              {cantidad(datos.consumo)} {datos.unidad.toLowerCase()}
              {datos.materialAcabado && ' y ' + cantidad(datos.consumoAcabado) + ' de ' + datos.materialAcabado} por pieza
              {datos.costo !== null && datos.costo !== undefined && ' · costo del material ' + pesos(datos.costo)}
            </p>
          )}
          <div className="flex flex-wrap gap-2">
            <BotonPrecio activo={!m.multiplicador} texto="Base" precio={datos.base} costo={datos.costo} onClick={() => elegirPrecio(null, datos.base)} />
            {datos.precios.map((p) => (
              <BotonPrecio
                key={p.multiplicador}
                activo={m.multiplicador === Number(p.multiplicador)}
                texto={'x' + Number(p.multiplicador)}
                precio={p.precio}
                costo={datos.costo}
                onClick={() => elegirPrecio(Number(p.multiplicador), p.precio)}
              />
            ))}
          </div>
          <p className="text-xs text-suave">Elija un precio o escriba otro en la columna Precio.</p>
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
