import { correo, esCorreo, esNombrePersona, esTelefono, MENSAJES, mayusculas, telefono } from '../../config/normalizar'
import { formato, registroNormalizado } from '../../components/formulario/registroNormalizado'
import { useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Campo from '../../components/ui/Campo'
import Casilla from '../../components/ui/Casilla'
import Selector from '../../components/ui/Selector'
import { pesos } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import SelectorMunicipio from '../empresa/SelectorMunicipio'
import { tercerosApi } from './api'
import CondicionesCliente from './CondicionesCliente'
import CondicionesProveedor from './CondicionesProveedor'
import { useTiposDocumento } from './useCatalogos'
import { aPeticion, valoresIniciales } from './valoresFormulario'
import { CAMPO } from '../../components/ui/estilosCampo'
import Cifra from '../../components/ui/Cifra'
import FacturasPorCobrar from '../cartera/FacturasPorCobrar'

export default function FormularioTerceroCampos({ tercero }) {
  const { data: sesion } = useSesion()
  const navegar = useNavigate()
  const consultas = useQueryClient()
  const tipos = useTiposDocumento()
  const [coincidencia, setCoincidencia] = useState(null)
  const editable = tienePermiso(sesion, tercero ? 'terceros:tercero:editar' : 'terceros:tercero:crear')
  const { register, handleSubmit, control, getValues, setValue, formState } = useForm({ defaultValues: valoresIniciales(tercero) })
  const tipoPersona = useWatch({ control, name: 'tipoPersona' })
  const esCliente = useWatch({ control, name: 'esCliente' })
  const esProveedor = useWatch({ control, name: 'esProveedor' })
  const errores = formState.errors

  const guardar = useMutation({
    mutationFn: (valores) => (tercero ? tercerosApi.actualizar(tercero.codigo, aPeticion(valores, tercero)) : tercerosApi.crear(aPeticion(valores, null))),
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ['terceros'] })
      consultas.invalidateQueries({ queryKey: ['tercero'] })
      navegar('/terceros')
    },
  })
  const estado = useMutation({
    mutationFn: () => tercerosApi.cambiarEstado(tercero.codigo, !tercero.activo),
    onSuccess: (datos) => {
      consultas.setQueryData(['tercero', tercero.codigo], datos)
      consultas.invalidateQueries({ queryKey: ['terceros'] })
    },
  })

  async function revisarDocumento() {
    const { tipoDocumento, numeroDocumento } = getValues()
    if (tercero || !numeroDocumento.trim()) {
      setCoincidencia(null)
      return
    }
    setCoincidencia(await tercerosApi.porDocumento(tipoDocumento, numeroDocumento))
  }

  const opcionesTipo = (tipos.data || [])
    .filter((tipo) => tipoPersona === 'NATURAL' || tipo.aplicaA !== 'NATURAL')
    .map((tipo) => ({ valor: tipo.codigo, texto: tipo.abreviatura + ' - ' + tipo.nombre }))

  return (
    <form onSubmit={handleSubmit((valores) => guardar.mutate(valores))} noValidate className="flex max-w-5xl flex-col gap-4">
      <Link to="/terceros" className="self-start text-sm text-acento hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-1 text-2xl font-semibold text-titulo">{tercero ? tercero.nombre : 'Nuevo cliente o proveedor'}</h1>
        {esCliente && <Etiqueta>Cliente</Etiqueta>}
        {esProveedor && <Etiqueta>Proveedor</Etiqueta>}
        {tercero && !tercero.activo && <Etiqueta apagada>Inactivo</Etiqueta>}
      </div>

      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {coincidencia && (
        <Alerta tipo="info">
          {coincidencia.nombre} ya está registrado con ese documento.{' '}
          <Link to={'/terceros/' + coincidencia.codigo} className="font-semibold underline">
            Abrirlo
          </Link>{' '}
          para marcarlo también como {coincidencia.esCliente ? 'proveedor' : 'cliente'}.
        </Alerta>
      )}

      {tercero && tercero.cliente && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Cifra marco etiqueta="Le debe" valor={pesos(tercero.debe)} fuerte={Number(tercero.debe) > 0} />
          <Cifra marco etiqueta="Saldo a favor" valor={pesos(tercero.saldoFavor)} />
          {tercero.proveedor && <Cifra marco etiqueta="Le debemos" valor={pesos(tercero.leDebemos)} />}
        </div>
      )}
      {tercero && tercero.cliente && Number(tercero.debe) > 0 && <FacturasPorCobrar cliente={tercero.codigo} />}

      <section className="flex flex-col gap-4 caja">
        <div className="flex gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input type="radio" value="NATURAL" disabled={!editable} {...register('tipoPersona')} className="accent-acento" />
            Persona
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" value="JURIDICA" disabled={!editable} {...register('tipoPersona')} className="accent-acento" />
            Empresa
          </label>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Selector id="tipoDocumento" etiqueta="Tipo de documento" opciones={opcionesTipo} disabled={!editable} registro={register('tipoDocumento')} />
          <Campo id="numeroDocumento" etiqueta="Número de documento" disabled={!editable} registro={register('numeroDocumento', { onBlur: revisarDocumento })} />
          {tipoPersona === 'JURIDICA' ? (
            <Campo
              id="razonSocial"
              etiqueta="Razón social"
              disabled={!editable}
              error={errores.razonSocial && errores.razonSocial.message}
              style={{ textTransform: 'uppercase' }}
              registro={registroNormalizado(register, setValue, 'razonSocial', mayusculas, {
                validate: (valor, valores) => valores.tipoPersona !== 'JURIDICA' || valor.trim() !== '' || 'Escriba la razón social',
              })}
            />
          ) : (
            <>
              <Campo
                id="nombres"
                etiqueta="Nombres"
                disabled={!editable}
                error={errores.nombres && errores.nombres.message}
                style={{ textTransform: 'uppercase' }}
                registro={registroNormalizado(register, setValue, 'nombres', mayusculas, {
                  validate: (valor, valores) => valores.tipoPersona !== 'NATURAL' || (valor.trim() !== '' ? esNombrePersona(valor.trim()) || MENSAJES.nombre : 'Escriba el nombre'),
                })}
              />
              <Campo
                id="apellidos"
                etiqueta="Apellidos"
                disabled={!editable}
                style={{ textTransform: 'uppercase' }}
                error={errores.apellidos && errores.apellidos.message}
                registro={registroNormalizado(register, setValue, 'apellidos', mayusculas, { validate: formato(esNombrePersona, MENSAJES.nombre) })}
              />
            </>
          )}
          <Campo
            id="nombreComercial"
            etiqueta="Nombre comercial"
            disabled={!editable}
            style={{ textTransform: 'uppercase' }}
            registro={registroNormalizado(register, setValue, 'nombreComercial', mayusculas)}
          />
          <Campo
            id="telefono"
            etiqueta="Teléfono"
            inputMode="tel"
            placeholder="Ej. 3001234567"
            disabled={!editable}
            error={errores.telefono && errores.telefono.message}
            registro={registroNormalizado(register, setValue, 'telefono', telefono, { validate: formato((v) => esTelefono(telefono(v)), MENSAJES.telefono) })}
          />
          <Campo
            id="correo"
            etiqueta="Correo"
            type="email"
            disabled={!editable}
            error={errores.correo && errores.correo.message}
            registro={registroNormalizado(register, setValue, 'correo', correo, { validate: formato((v) => esCorreo(correo(v)), MENSAJES.correo) })}
          />
          <Campo id="direccion" etiqueta="Dirección" disabled={!editable} style={{ textTransform: 'uppercase' }} registro={registroNormalizado(register, setValue, 'direccion', mayusculas)} />
          <Controller
            name="municipio"
            control={control}
            render={({ field }) => (
              <SelectorMunicipio
                id="municipio"
                etiqueta="Municipio"
                valor={field.value}
                nombre={tercero && tercero.municipio ? tercero.municipio.nombre : ''}
                onCambiar={field.onChange}
                disabled={!editable}
              />
            )}
          />
          <Casilla id="responsableIva" etiqueta="Responsable de IVA" disabled={!editable} registro={register('responsableIva')} />
        </div>
      </section>

      <section className="flex flex-col gap-4 caja">
        <div className="flex flex-wrap gap-6">
          <Casilla
            id="esCliente"
            etiqueta="Es cliente"
            ayuda={tercero && tercero.cliente ? 'Ya es cliente' : 'Le vende'}
            disabled={!editable || Boolean(tercero && tercero.cliente)}
            registro={register('esCliente')}
          />
          <Casilla
            id="esProveedor"
            etiqueta="Es proveedor"
            ayuda={tercero && tercero.proveedor ? 'Ya es proveedor' : 'Le compra'}
            disabled={!editable || Boolean(tercero && tercero.proveedor)}
            registro={register('esProveedor')}
          />
        </div>
        {esCliente && <CondicionesCliente register={register} control={control} editable={editable} />}
        {esProveedor && <CondicionesProveedor register={register} editable={editable} />}
      </section>

      <section className="caja">
        <label htmlFor="notas" className="text-sm font-medium">
          Notas
        </label>
        <textarea id="notas" rows="3" disabled={!editable} {...register('notas')} className={'mt-1 w-full ' + CAMPO} />
      </section>

      {editable && (
        <div className="flex flex-wrap gap-2">
          <Boton type="submit" cargando={guardar.isPending} icono="bi-check-lg">
            Guardar
          </Boton>
          {tercero && (
            <Boton variante="secundario" cargando={estado.isPending} onClick={() => estado.mutate()}>
              {tercero.activo ? 'Desactivar' : 'Activar'}
            </Boton>
          )}
        </div>
      )}
    </form>
  )
}

// Lo que es la persona (cliente, proveedor) o su estado, junto al nombre
function Etiqueta({ apagada, children }) {
  return <span className={'px-2 py-0.5 text-xs font-medium ' + (apagada ? 'border border-tinta/15 text-tinta/55' : 'bg-acento/10 text-acento')}>{children}</span>
}
