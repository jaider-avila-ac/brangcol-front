import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { pesos } from '../../config/formato'
import { productosApi } from './api'
import { useUnidades } from './useCatalogosProducto'
import CamposCobro from './CamposCobro'
import { cobroAPeticion, cobroInicial } from './cobro'
import { aPeticion, tarifaDe, valoresIniciales } from './valoresProducto'

const CAMPO = 'border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

// Como se cobra el producto al venderlo o cotizarlo, con su precio e impuesto
export default function CobroProducto({ producto, impuestos, editable, onGuardado }) {
  const medida = useQuery({ queryKey: ['medida', producto.codigo], queryFn: () => productosApi.medida(producto.codigo) })
  const unidades = useUnidades()
  if (medida.isPending || unidades.isPending) {
    return <Cargando />
  }
  if (medida.isError) {
    return <Alerta>{medida.error.message}</Alerta>
  }
  const info = (unidades.data || []).find((u) => u.codigo === producto.unidad)
  return (
    <Formulario
      producto={producto}
      impuestos={impuestos}
      inicial={medida.data}
      editable={editable}
      onGuardado={onGuardado}
      unidadNombre={info ? info.nombre.toLowerCase() : producto.unidadSimbolo}
      magnitud={info ? info.magnitud : 'UNIDAD'}
    />
  )
}

function Formulario({ producto, impuestos, inicial, editable, onGuardado, unidadNombre, magnitud }) {
  const consultas = useQueryClient()
  const valores = valoresIniciales(producto, impuestos)
  const [datos, setDatos] = useState(cobroInicial(inicial))
  // El precio se muestra sin impuesto; si se marca la casilla, lo escrito ya trae el impuesto
  const precioGuardado = String(Number(producto.precioVenta || 0))
  const minimoGuardado = producto.precioMinimo === null || producto.precioMinimo === undefined ? '' : String(Number(producto.precioMinimo))
  const [precio, setPrecio] = useState({ precio: precioGuardado, precioMinimo: minimoGuardado, impuesto: valores.impuesto, incluyeImpuesto: false })
  const [guardado, setGuardado] = useState(false)
  const guardar = useMutation({
    mutationFn: async () => {
      if (precio.precio !== precioGuardado || precio.precioMinimo !== minimoGuardado || precio.impuesto !== valores.impuesto || precio.incluyeImpuesto) {
        await productosApi.actualizar(producto.codigo, aPeticion({ ...valores, ...precio }, impuestos))
      }
      return productosApi.guardarMedida(producto.codigo, cobroAPeticion(datos))
    },
    onSuccess: (respuesta) => {
      consultas.setQueryData(['medida', producto.codigo], respuesta)
      consultas.invalidateQueries({ queryKey: ['producto', producto.codigo] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      if (onGuardado) {
        onGuardado()
        return
      }
      setGuardado(true)
    },
  })

  function cambiarPrecio(cambios) {
    setGuardado(false)
    const nuevo = { ...precio, ...cambios }
    // Sin impuesto no hay nada que incluir
    if (nuevo.impuesto === '') {
      nuevo.incluyeImpuesto = false
    }
    setPrecio(nuevo)
  }

  const tarifa = tarifaDe(impuestos, precio.impuesto)
  const numero = Number(precio.precio || 0)
  const sinImpuesto = precio.incluyeImpuesto ? numero / (1 + tarifa / 100) : numero
  const alCliente = precio.incluyeImpuesto ? numero : numero * (1 + tarifa / 100)
  const porUnidad = datos.formaCobro === 'UNIDAD'

  return (
    <div className="flex flex-col gap-4">
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {guardado && <Alerta tipo="exito">Guardado</Alerta>}
      <CamposCobro
        datos={datos}
        onCambiar={(d) => {
          setGuardado(false)
          setDatos(d)
        }}
        unidad={producto.unidad}
        unidadNombre={unidadNombre}
        magnitud={magnitud}
        costoUnidad={inicial.costoUnidad}
        editable={editable}
      >
        <section className="grid grid-cols-1 gap-4 border border-azul/10 bg-blanco p-4 md:grid-cols-3">
          {porUnidad && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              Precio por {unidadNombre}
              <CampoDinero value={precio.precio} onChange={(e) => cambiarPrecio({ precio: e.target.value })} disabled={!editable} className={CAMPO} />
            </label>
          )}
          <label className="flex flex-col gap-1 text-sm font-medium">
            Impuesto
            <select value={precio.impuesto} onChange={(e) => cambiarPrecio({ impuesto: e.target.value })} disabled={!editable} className={CAMPO}>
              <option value="">Sin impuesto</option>
              {impuestos.map((i) => (
                <option key={i.codigo} value={i.codigo}>
                  {i.nombre}
                </option>
              ))}
            </select>
          </label>
          {porUnidad && (
            <label className={'flex items-end gap-2 pb-2 text-sm ' + (precio.impuesto === '' ? 'text-negro/55' : '')}>
              <input
                type="checkbox"
                checked={precio.incluyeImpuesto}
                onChange={(e) => cambiarPrecio({ incluyeImpuesto: e.target.checked })}
                disabled={!editable || precio.impuesto === ''}
                className="accent-morado"
              />
              El precio ya incluye el impuesto
            </label>
          )}
          {porUnidad && (
            <label className="flex flex-col gap-1 text-sm font-medium">
              Precio mínimo (opcional)
              <CampoDinero value={precio.precioMinimo} onChange={(e) => cambiarPrecio({ precioMinimo: e.target.value })} disabled={!editable} placeholder="Sin mínimo" className={CAMPO} />
              <span className="text-xs font-normal text-negro/55">
                {precio.precioMinimo !== '' && Number(precio.precioMinimo) > Number(precio.precio || 0) ? 'Es mayor que el precio de referencia' : 'Por debajo solo vende quien tiene permiso'}
              </span>
            </label>
          )}
          {porUnidad && tarifa > 0 && (
            <p className="text-sm text-negro/55 md:col-span-3">
              {precio.incluyeImpuesto ? 'Sin impuesto: ' : 'Al cliente: '}
              <strong className="text-negro">{pesos(precio.incluyeImpuesto ? sinImpuesto : alCliente)}</strong>
            </p>
          )}
        </section>
      </CamposCobro>
      {editable && (
        <div>
          <Boton onClick={() => guardar.mutate()} cargando={guardar.isPending} icono="bi-check-lg">
            Guardar
          </Boton>
        </div>
      )}
    </div>
  )
}
