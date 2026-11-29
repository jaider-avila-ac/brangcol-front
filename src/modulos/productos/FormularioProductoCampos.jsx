import Ayuda from '../../components/ui/Ayuda'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import Casilla from '../../components/ui/Casilla'
import Selector from '../../components/ui/Selector'
import { tienePermiso, useSesion } from '../auth/useSesion'
import { productosApi } from './api'
import CodigosBarras from './CodigosBarras'
import CostosProducto from './CostosProducto'
import SelectorTipo from './SelectorTipo'
import { FISICOS } from './tipos'
import UnidadesAlternas from './UnidadesAlternas'
import { useCategorias, useMarcas, useUnidades } from './useCatalogosProducto'
import { aPeticion, valoresIniciales } from './valoresProducto'

// Crear pide solo lo minimo; en la ficha cada tarjeta abre una parte (seccion): datos, presentaciones, clasificacion o barras
export default function FormularioProductoCampos({ producto, impuestos, tipoInicial, seccion, onGuardado }) {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const unidades = useUnidades()
  const categorias = useCategorias()
  const marcas = useMarcas()
  const editable = tienePermiso(sesion, 'productos:item:gestionar')
  const { register, handleSubmit, control, formState, setValue } = useForm({ defaultValues: valoresIniciales(producto, impuestos, tipoInicial) })
  const [conDescripcion, setConDescripcion] = useState(Boolean(producto && producto.descripcion))
  const [guardado, setGuardado] = useState(false)
  const [tipo, unidad] = useWatch({ control, name: ['tipo', 'unidad'] })
  const errores = formState.errors
  const unidadElegida = (unidades.data || []).find((u) => u.codigo === unidad)
  const nuevo = !producto
  const ver = (parte) => (nuevo ? parte === 'datos' : seccion === parte)

  const guardar = useMutation({
    mutationFn: (valores) => (producto ? productosApi.actualizar(producto.codigo, aPeticion(valores, impuestos)) : productosApi.crear(aPeticion(valores, impuestos))),
    onSuccess: (datos) => {
      consultas.invalidateQueries({ queryKey: ['productos'] })
      consultas.setQueryData(['producto', datos.codigo], datos)
      if (nuevo) {
        navegar('/productos/' + datos.codigo, { replace: true, state: { creado: true } })
        return
      }
      if (onGuardado) {
        onGuardado()
        return
      }
      setGuardado(true)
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
  const opcionesCategoria = (categorias.data || []).filter((c) => c.activa).map((c) => ({ valor: c.codigo, texto: c.padreNombre ? c.padreNombre + ' / ' + c.nombre : c.nombre }))
  const opcionesMarca = (marcas.data || []).filter((m) => m.activa).map((m) => ({ valor: m.codigo, texto: m.nombre }))

  return (
    <div className="flex max-w-5xl flex-col gap-4">
      {nuevo && (
        <Link to="/productos" className="text-sm text-marca hover:underline">
          <i className="bi bi-arrow-left" /> Volver
        </Link>
      )}

      <form onSubmit={handleSubmit((valores) => guardar.mutate(valores))} onChange={() => setGuardado(false)} noValidate className="flex flex-col gap-4">
        {nuevo && (
          <div>
            <p className="text-lg font-semibold">Nuevo producto</p>
            <p className="text-sm text-suave">Solo lo básico. Precio, presentaciones y lo demás se completan después en su ficha.</p>
          </div>
        )}
        {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
        {guardado && <Alerta tipo="exito">Guardado</Alerta>}

        {!nuevo && seccion === 'datos' && producto.manejaInventario && <CostosProducto producto={producto} />}

        {ver('datos') && (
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
          </section>
        )}

        {ver('datos') && (
          <section className="grid grid-cols-1 gap-4 border border-borde bg-superficie p-4 md:grid-cols-2">
            <Campo
              id="nombre"
              etiqueta="Nombre"
              disabled={!editable}
              error={errores.nombre && errores.nombre.message}
              registro={register('nombre', { validate: (v) => v.trim() !== '' || 'Escriba el nombre' })}
            />
            <Selector
              id="unidad"
              etiqueta={
                <span className="inline-flex items-center">
                  Se mide en <Ayuda tema="seMideEn" />
                </span>
              }
              opciones={opcionesUnidad}
              disabled={!editable}
              registro={register('unidad')}
            />
            {unidadElegida && unidadElegida.permiteFraccion && (
              <Casilla id="permiteFraccion" etiqueta="Permite decimales" ayuda={'Ej. 1,5 ' + unidadElegida.simbolo} disabled={!editable} registro={register('permiteFraccion')} />
            )}
          </section>
        )}

        {ver('presentaciones') && (
          <section className="border border-borde bg-superficie p-4">
            <UnidadesAlternas control={control} register={register} unidadBase={unidad} editable={editable} />
          </section>
        )}

        {ver('clasificacion') && (
          <section className="grid grid-cols-1 gap-4 border border-borde bg-superficie p-4 md:grid-cols-2">
            <Campo id="sku" etiqueta="Código interno" placeholder="Automático" disabled={!editable} registro={register('sku')} />
            <span />
            <Selector id="categoria" etiqueta="Categoría" vacio="Sin categoría" opciones={opcionesCategoria} disabled={!editable} registro={register('categoria')} />
            <Selector id="marca" etiqueta="Marca" vacio="Sin marca" opciones={opcionesMarca} disabled={!editable} registro={register('marca')} />
            {conDescripcion ? (
              <div className="md:col-span-2">
                <label htmlFor="descripcion" className="text-sm font-medium">
                  Descripción
                </label>
                <textarea
                  id="descripcion"
                  rows="2"
                  disabled={!editable}
                  {...register('descripcion')}
                  className="mt-1 w-full border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca"
                />
              </div>
            ) : (
              editable && (
                <button type="button" onClick={() => setConDescripcion(true)} className="justify-self-start text-xs text-marca hover:underline md:col-span-2">
                  <i className="bi bi-plus-lg" /> Descripción
                </button>
              )
            )}
          </section>
        )}

        {ver('barras') && (
          <section className="border border-borde bg-superficie p-4">
            <div className="flex flex-col gap-4">
              <Controller
                name="codigosBarras"
                control={control}
                render={({ field }) => (
                  <CodigosBarras
                    valor={field.value}
                    onCambiar={(v) => {
                      setGuardado(false)
                      field.onChange(v)
                    }}
                    disabled={!editable}
                  />
                )}
              />
            </div>
          </section>
        )}

        {editable && (
          <div className="flex flex-wrap gap-2">
            <Boton type="submit" cargando={guardar.isPending} icono="bi-check-lg">
              {nuevo ? 'Crear producto' : 'Guardar'}
            </Boton>
            {!nuevo && seccion === 'datos' && (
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
