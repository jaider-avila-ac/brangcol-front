import Ayuda from '../../components/ui/Ayuda'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { pesos } from '../../config/formato'
import { productosApi } from './api'

const CAMPO = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'

const FORMAS = [
  { valor: 'UNIDAD', texto: 'Por unidad', ayuda: 'Precio fijo por unidad' },
  { valor: 'AREA', texto: 'Por cm²', ayuda: 'Vinilo, banner, lona' },
  { valor: 'MEDIDA_FIJA', texto: 'Por tamaño', ayuda: 'Acrílico: cada tamaño con su precio' },
]

// Como se cobra el producto al venderlo o cotizarlo
export default function CobroProducto({ producto, editable }) {
  const medida = useQuery({ queryKey: ['medida', producto.codigo], queryFn: () => productosApi.medida(producto.codigo) })
  const multiplicadores = useQuery({ queryKey: ['multiplicadores'], queryFn: productosApi.multiplicadores })
  if (medida.isPending || multiplicadores.isPending) {
    return <Cargando />
  }
  if (medida.isError) {
    return <Alerta>{medida.error.message}</Alerta>
  }
  return <Formulario producto={producto} inicial={medida.data} multiplicadores={multiplicadores.data ? multiplicadores.data.multiplicadores : []} editable={editable} />
}

// Lo que cuesta el cm² segun la compra (costo promedio), al lado del valor de venta
function CostoCm2({ producto, costoUnidad, anchoRollo, valor }) {
  if (costoUnidad === null || costoUnidad === undefined || Number(costoUnidad) <= 0) {
    return null
  }
  let costo = null
  let detalle = ''
  if (producto.unidad === 'MTR' && anchoRollo > 0) {
    costo = Number(costoUnidad) / (anchoRollo * 100)
    detalle = 'metro a ' + pesos(costoUnidad)
  } else if (producto.unidad === 'MTK') {
    costo = Number(costoUnidad) / 10000
    detalle = 'm² a ' + pesos(costoUnidad)
  }
  if (costo === null) {
    return null
  }
  const texto = costo.toLocaleString('es-CO', { maximumFractionDigits: 3 })
  return (
    <p className="text-sm">
      Costo del cm²: <span className="font-semibold">$ {texto}</span> <span className="text-xs text-suave">({detalle})</span>
      {valor > 0 && <span className="block text-xs text-suave">Se vende a {(valor / costo).toLocaleString('es-CO', { maximumFractionDigits: 1 })} veces el costo</span>}
    </p>
  )
}

function Formulario({ producto, inicial, multiplicadores, editable }) {
  const consultas = useQueryClient()
  const [datos, setDatos] = useState({
    formaCobro: inicial.formaCobro,
    valorCm2: inicial.valorCm2 === null ? '' : String(Number(inicial.valorCm2)),
    enRollo: inicial.anchoRollo !== null,
    anchoRollo: inicial.anchoRollo === null ? '' : String(Number(inicial.anchoRollo)),
    usaMultiplicadores: inicial.usaMultiplicadores,
    medidasFijas: inicial.medidasFijas.map((f) => ({ ancho: String(Number(f.ancho)), alto: String(Number(f.alto)), precio: String(Number(f.precio)) })),
  })
  const [guardado, setGuardado] = useState(false)
  const guardar = useMutation({
    mutationFn: () =>
      productosApi.guardarMedida(producto.codigo, {
        formaCobro: datos.formaCobro,
        valorCm2: datos.valorCm2 === '' ? null : Number(datos.valorCm2),
        anchoRollo: datos.enRollo && datos.anchoRollo !== '' ? Number(datos.anchoRollo) : null,
        usaMultiplicadores: datos.usaMultiplicadores,
        medidasFijas: datos.medidasFijas.map((f) => ({ ancho: Number(f.ancho), alto: Number(f.alto), precio: Number(f.precio) })),
      }),
    onSuccess: (respuesta) => {
      consultas.setQueryData(['medida', producto.codigo], respuesta)
      consultas.invalidateQueries({ queryKey: ['producto', producto.codigo] })
      setGuardado(true)
    },
  })

  function cambiar(cambios) {
    setGuardado(false)
    setDatos({ ...datos, ...cambios })
  }

  function cambiarFija(indice, cambios) {
    const nuevas = []
    for (let i = 0; i < datos.medidasFijas.length; i++) {
      nuevas.push(i === indice ? { ...datos.medidasFijas[i], ...cambios } : datos.medidasFijas[i])
    }
    cambiar({ medidasFijas: nuevas })
  }

  const enMetros = producto.unidad === 'MTR'

  return (
    <div className="flex flex-col gap-4">
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {guardado && <Alerta tipo="exito">Guardado</Alerta>}

      <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
        <p className="flex items-center font-semibold">
          ¿Cómo se cobra? <Ayuda tema="cobroMedida" />
        </p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {FORMAS.map((f) => (
            <button
              key={f.valor}
              type="button"
              disabled={!editable}
              onClick={() => cambiar({ formaCobro: f.valor })}
              className={'flex flex-col gap-1 border p-3 text-left ' + (datos.formaCobro === f.valor ? 'border-marca' : 'border-borde hover:bg-superficie-alt')}
            >
              <span className="text-sm font-medium">{f.texto}</span>
              <span className="text-xs text-suave">{f.ayuda}</span>
            </button>
          ))}
        </div>
      </section>

      {datos.formaCobro === 'AREA' && (
        <section className="flex flex-col gap-4 border border-borde bg-superficie p-4">
          <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
            Valor del cm²
            <input type="number" min="0" step="any" value={datos.valorCm2} onChange={(e) => cambiar({ valorCm2: e.target.value })} disabled={!editable} placeholder="Ej. 2" className={CAMPO} />
            <span className="text-xs font-normal text-suave">Se puede cambiar al cotizar</span>
          </label>
          <CostoCm2 producto={producto} costoUnidad={inicial.costoUnidad} anchoRollo={datos.enRollo ? Number(datos.anchoRollo) : 0} valor={Number(datos.valorCm2)} />

          <div className="flex flex-col gap-2">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={datos.enRollo} onChange={(e) => cambiar({ enRollo: e.target.checked })} disabled={!editable} className="accent-marca" />
              Es un rollo <Ayuda tema="rollo" />
            </label>
            {datos.enRollo && (
              <div className="flex flex-col gap-1 pl-6">
                <label className="flex max-w-xs flex-col gap-1 text-sm font-medium">
                  Ancho (cm)
                  <input type="number" min="1" step="any" value={datos.anchoRollo} onChange={(e) => cambiar({ anchoRollo: e.target.value })} disabled={!editable} placeholder="Ej. 120" className={CAMPO} />
                </label>
                <p className="text-xs text-suave">Se cobra todo el ancho. Al vender se pide el largo.</p>
                {!enMetros && <p className="text-xs text-marca">La unidad del producto debe ser metro (pestaña Datos)</p>}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={datos.usaMultiplicadores} onChange={(e) => cambiar({ usaMultiplicadores: e.target.checked })} disabled={!editable} className="accent-marca" />
              Usar multiplicadores <Ayuda tema="multiplicadores" />
            </label>
            <p className="pl-6 text-xs text-suave">{multiplicadores.map((m) => 'x' + Number(m)).join(', ')}</p>
          </div>
        </section>
      )}

      {datos.formaCobro === 'MEDIDA_FIJA' && (
        <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
          <div>
            <p className="font-semibold">Tamaños y precios</p>
            <p className="text-xs text-suave">Medidas en cm</p>
          </div>
          <table className="w-full max-w-xl text-sm">
            <thead className="text-left text-xs text-suave">
              <tr>
                <th className="pb-1 font-medium">Ancho</th>
                <th className="pb-1 font-medium">Alto</th>
                <th className="pb-1 font-medium">Precio sin IVA</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {datos.medidasFijas.map((f, indice) => (
                <tr key={indice}>
                  <td className="py-1 pr-2">
                    <input type="number" min="1" step="any" value={f.ancho} onChange={(e) => cambiarFija(indice, { ancho: e.target.value })} disabled={!editable} className={CAMPO + ' w-24'} />
                  </td>
                  <td className="py-1 pr-2">
                    <input type="number" min="1" step="any" value={f.alto} onChange={(e) => cambiarFija(indice, { alto: e.target.value })} disabled={!editable} className={CAMPO + ' w-24'} />
                  </td>
                  <td className="py-1 pr-2">
                    <input type="number" min="0" step="any" value={f.precio} onChange={(e) => cambiarFija(indice, { precio: e.target.value })} disabled={!editable} className={CAMPO + ' w-32'} />
                    {f.precio !== '' && <span className="ml-2 text-xs text-suave">{pesos(f.precio)}</span>}
                  </td>
                  <td className="py-1 text-right">
                    {editable && (
                      <button type="button" onClick={() => cambiar({ medidasFijas: datos.medidasFijas.filter((_, i) => i !== indice) })} className="px-1 text-suave hover:text-marca" aria-label="Quitar">
                        <i className="bi bi-trash" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {editable && (
            <div>
              <Boton variante="secundario" icono="bi-plus-lg" onClick={() => cambiar({ medidasFijas: [...datos.medidasFijas, { ancho: '', alto: '', precio: '' }] })}>
                Agregar tamaño
              </Boton>
            </div>
          )}
        </section>
      )}

      {editable && (
        <div>
          <Boton onClick={() => guardar.mutate()} cargando={guardar.isPending}>
            Guardar
          </Boton>
        </div>
      )}
    </div>
  )
}
