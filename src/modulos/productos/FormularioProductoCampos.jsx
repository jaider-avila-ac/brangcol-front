import Ayuda from '../../components/ui/Ayuda'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import Casilla from '../../components/ui/Casilla'
import Selector from '../../components/ui/Selector'
import { pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { productosApi } from './api'
import CodigosBarras from './CodigosBarras'
import CostosProducto from './CostosProducto'
import ExistenciaInicial from './ExistenciaInicial'
import SelectorTipo from './SelectorTipo'
import { ayudaReceta, componentesAPeticion, tituloReceta } from './receta'
import TablaReceta from './TablaReceta'
import { CON_RECETA, FISICOS, RECETA_OBLIGATORIA } from './tipos'
import UnidadesAlternas from './UnidadesAlternas'
import { useCategorias, useMarcas, useUnidades } from './useCatalogosProducto'
import { aPeticion, controlaInventario, tarifaDe, valoresIniciales } from './valoresProducto'

export default function FormularioProductoCampos({ producto, impuestos, tipoInicial }) {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const ubicacion = useLocation()
  const consultas = useQueryClient()
  const unidades = useUnidades()
  const categorias = useCategorias()
  const marcas = useMarcas()
  const editable = tienePermiso(sesion, 'productos:item:gestionar')
  const { register, handleSubmit, control, formState, setValue } = useForm({ defaultValues: valoresIniciales(producto, impuestos, tipoInicial) })
  const [componentes, setComponentes] = useState([])
  const [rinde, setRinde] = useState(1)
  const [conDescripcion, setConDescripcion] = useState(Boolean(producto && producto.descripcion))
  const aviso = ubicacion.state && ubicacion.state.aviso
  const [tipo, unidad, impuesto, precio, incluyeImpuesto, manejaInventario] = useWatch({ control, name: ['tipo', 'unidad', 'impuesto', 'precio', 'incluyeImpuesto', 'manejaInventario'] })
  const controla = controlaInventario({ tipo, manejaInventario })
  const errores = formState.errors
  const unidadElegida = (unidades.data || []).find((u) => u.codigo === unidad)
  const tarifa = tarifaDe(impuestos, impuesto)

  // Al crear, el producto y lo que lleva se guardan juntos
  const guardar = useMutation({
    mutationFn: async (valores) => {
      if (producto) {
        return { datos: await productosApi.actualizar(producto.codigo, aPeticion(valores, impuestos)) }
      }
      if (RECETA_OBLIGATORIA.includes(valores.tipo) && componentes.length === 0) {
        throw new Error(valores.tipo === 'FABRICADO' ? 'Indique lo que gasta al producirlo' : 'Agregue los productos que lleva el combo o receta')
      }
      const datos = await productosApi.crear(aPeticion(valores, impuestos))
      if (CON_RECETA.includes(datos.tipo) && componentes.length > 0) {
        try {
          await productosApi.guardarReceta(datos.codigo, componentesAPeticion(componentes, rinde))
        } catch (error) {
          return { datos, aviso: 'El producto se creó, pero lo que lleva no se guardó: ' + error.message }
        }
      }
      return { datos }
    },
    onSuccess: ({ datos, aviso: avisoReceta }, valores) => {
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.invalidateQueries({ queryKey: ['recetas'] })
      consultas.setQueryData(['producto', datos.codigo], datos)
      if (avisoReceta) {
        navegar('/productos/' + datos.codigo, { replace: true, state: { aviso: avisoReceta } })
        return
      }
      if (!producto && valores.inicial && valores.inicial.origen === 'COMPRA') {
        navegar('/compras/nueva?producto=' + datos.codigo)
        return
      }
      navegar('/productos')
    },
  })
  const estado = useMutation({
    mutationFn: () => productosApi.cambiarEstado(producto.codigo, !producto.activo),
    onSuccess: (datos) => {
      consultas.setQueryData(['producto', producto.codigo], datos)
      consultas.invalidateQueries({ queryKey: ['productos'] })
    },
  })

  const opcionesUnidad = (unidades.data || []).map((u) => ({ valor: u.codigo, texto: u.nombre + ' (' + u.simbolo + ')' }))
  const opcionesImpuesto = impuestos.map((i) => ({ valor: i.codigo, texto: i.nombre }))
  const opcionesCategoria = (categorias.data || []).filter((c) => c.activa).map((c) => ({ valor: c.codigo, texto: c.padreNombre ? c.padreNombre + ' / ' + c.nombre : c.nombre }))
  const opcionesMarca = (marcas.data || []).filter((m) => m.activa).map((m) => ({ valor: m.codigo, texto: m.nombre }))
  const precioNumero = Number(precio || 0)
  const precioSinImpuesto = incluyeImpuesto ? precioNumero / (1 + tarifa / 100) : precioNumero
  const precioFinal = incluyeImpuesto ? precioNumero : precioNumero * (1 + tarifa / 100)

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      {!producto && (
        <Link to="/productos" className="text-sm text-marca hover:underline">
          <i className="bi bi-arrow-left" /> Volver
        </Link>
      )}

      <form onSubmit={handleSubmit((valores) => guardar.mutate(valores))} noValidate className="flex flex-col gap-4">
        {aviso && <Alerta>{aviso}</Alerta>}
        {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}

        {producto && producto.manejaInventario && <CostosProducto producto={producto} />}

        <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
          <p className="flex items-center font-semibold">
            ¿Qué es? <Ayuda tema="tipoProducto" />
          </p>
          <Controller name="tipo" control={control} render={({ field }) => <SelectorTipo valor={field.value} onCambiar={field.onChange} disabled={!editable} />} />
          {FISICOS.includes(tipo) && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={tipo === 'SIMPLE'} disabled={!editable} onChange={(e) => setValue('tipo', e.target.checked ? 'SIMPLE' : 'INSUMO')} className="accent-marca" />
              Se vende <Ayuda tema="seVende" />
            </label>
          )}
          {tipo === 'SIMPLE' && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" disabled={!editable} {...register('manejaInventario')} className="accent-marca" />
              Lleva existencias <Ayuda tema="existencias" />
            </label>
          )}
          {tipo === 'SIMPLE' && manejaInventario && (
            <div className="max-w-xs">
              <Campo id="mermaPorcentaje" etiqueta="Merma %" type="number" min="0" max="50" step="0.01" disabled={!editable} ayuda={<Ayuda tema="merma" />} error={errores.mermaPorcentaje && errores.mermaPorcentaje.message} registro={register('mermaPorcentaje', { validate: (v) => v === '' || (Number(v) >= 0 && Number(v) <= 50) || 'Entre 0 y 50' })} />
            </div>
          )}
        </section>

        <section className="grid grid-cols-1 gap-4 border border-borde bg-superficie p-4 md:grid-cols-2">
          <Campo id="nombre" etiqueta="Nombre" disabled={!editable} error={errores.nombre && errores.nombre.message} registro={register('nombre', { validate: (v) => v.trim() !== '' || 'Escriba el nombre' })} />
          <Campo id="sku" etiqueta="Código interno" placeholder="Automático" disabled={!editable} registro={register('sku')} />
          <Selector id="categoria" etiqueta="Categoría" vacio="Sin categoría" opciones={opcionesCategoria} disabled={!editable} registro={register('categoria')} />
          <Selector id="marca" etiqueta="Marca" vacio="Sin marca" opciones={opcionesMarca} disabled={!editable} registro={register('marca')} />
          <Selector id="unidad" etiqueta="Se mide en" opciones={opcionesUnidad} disabled={!editable} registro={register('unidad')} />
          {unidadElegida && unidadElegida.permiteFraccion ? (
            <Casilla id="permiteFraccion" etiqueta="Permite decimales" ayuda={'Ej. 1,5 ' + unidadElegida.simbolo} disabled={!editable} registro={register('permiteFraccion')} />
          ) : (
            <span />
          )}
          {conDescripcion ? (
            <div className="md:col-span-2">
              <label htmlFor="descripcion" className="text-sm font-medium">
                Descripción
              </label>
              <textarea id="descripcion" rows="2" disabled={!editable} {...register('descripcion')} className="mt-1 w-full border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca" />
            </div>
          ) : (
            editable && (
              <button type="button" onClick={() => setConDescripcion(true)} className="justify-self-start text-xs text-marca hover:underline md:col-span-2">
                <i className="bi bi-plus-lg" /> Descripción
              </button>
            )
          )}
        </section>

        {tipo !== 'INSUMO' && (
          <section className="grid grid-cols-1 gap-4 border border-borde bg-superficie p-4 md:grid-cols-3">
            <Campo id="precio" etiqueta={'Precio de venta por ' + (unidadElegida ? unidadElegida.nombre.toLowerCase() : 'unidad')} type="number" min="0" disabled={!editable} registro={register('precio')} />
            <Selector id="impuesto" etiqueta="Impuesto" opciones={opcionesImpuesto} disabled={!editable} registro={register('impuesto')} />
            <div className="flex flex-col justify-end gap-2">
              <Casilla id="incluyeImpuesto" etiqueta="El precio ya incluye el impuesto" disabled={!editable} registro={register('incluyeImpuesto')} />
            </div>
            <p className="text-sm text-suave md:col-span-3">
              Sin impuesto: <strong className="text-texto">{pesos(precioSinImpuesto)}</strong> · Al cliente: <strong className="text-texto">{pesos(precioFinal)}</strong>
            </p>
          </section>
        )}

        <section className="flex flex-col gap-4 border border-borde bg-superficie p-4">
          <Controller name="codigosBarras" control={control} render={({ field }) => <CodigosBarras valor={field.value} onCambiar={field.onChange} disabled={!editable} />} />
          <UnidadesAlternas control={control} register={register} unidadBase={unidad} editable={editable} />
        </section>

        {!producto && controla && (tienePermiso(sesion, 'inventario:ajuste:gestionar') || tienePermiso(sesion, 'compras:compra:gestionar')) && (
          <ExistenciaInicial register={register} control={control} setValue={setValue} unidadBase={unidad} catalogoUnidades={unidades.data} puedeCargar={tienePermiso(sesion, 'inventario:ajuste:gestionar')} puedeComprar={tienePermiso(sesion, 'compras:compra:gestionar')} />
        )}

        {!producto && CON_RECETA.includes(tipo) && (
          <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
            <div>
              <p className="font-semibold">{tituloReceta(tipo)}</p>
              <p className="text-xs text-suave">{ayudaReceta(tipo)}</p>
            </div>
            <TablaReceta filas={componentes} onCambiar={setComponentes} editable={editable} rinde={rinde} onRinde={setRinde} />
          </section>
        )}

        {editable && (
          <div className="flex flex-wrap gap-2">
            <Boton type="submit" cargando={guardar.isPending} icono="bi-check-lg">
              Guardar
            </Boton>
            {producto && (
              <Boton variante="secundario" cargando={estado.isPending} onClick={() => estado.mutate()}>
                {producto.activo ? 'Desactivar' : 'Activar'}
              </Boton>
            )}
          </div>
        )}
      </form>

    </div>
  )
}
