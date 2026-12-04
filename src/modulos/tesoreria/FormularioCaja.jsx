import { catalogo } from '../../config/normalizar'
import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { tesoreriaApi } from './api'
import { TIPOS_CAJA, TIPOS_CUENTA } from './textos'
import { CAMPO } from '../../components/ui/estilosCampo'
import EnvolturaCampo from '../../components/ui/EnvolturaCampo'

// Crear o editar una caja o cuenta bancaria. El tipo no cambia despues de creada.
export default function FormularioCaja({ caja, onListo }) {
  const consultas = useQueryClient()
  const bancos = useQuery({ queryKey: ['bancos'], queryFn: tesoreriaApi.bancos, staleTime: Infinity })
  const [datos, setDatos] = useState({
    tipo: caja ? caja.tipo : 'CAJA_POS',
    nombre: caja ? caja.nombre : '',
    activa: caja ? caja.activa : true,
    banco: caja && caja.banco ? caja.banco : '',
    numeroCuenta: caja && caja.numeroCuenta ? caja.numeroCuenta : '',
    tipoCuenta: caja && caja.tipoCuenta ? caja.tipoCuenta : 'AHORROS',
    montoFondo: caja && caja.montoFondo ? String(Number(caja.montoFondo)) : '',
  })
  const guardar = useMutation({
    mutationFn: () => {
      const cuerpo = { ...datos, montoFondo: datos.montoFondo === '' ? null : Number(datos.montoFondo) }
      return caja ? tesoreriaApi.actualizarCaja(caja.codigo, cuerpo) : tesoreriaApi.crearCaja(cuerpo)
    },
    onSuccess: (lista) => {
      consultas.setQueryData(['cajas'], lista)
      consultas.invalidateQueries({ queryKey: ['turno', 'cajas'] })
      onListo()
    },
  })
  const cambiar = (campo, valor) => setDatos({ ...datos, [campo]: valor })
  const clase = CAMPO

  return (
    <section className="flex flex-col gap-3 caja">
      <p className="font-semibold">{caja ? 'Editar ' + caja.nombre : 'Nueva caja o cuenta'}</p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {!caja && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {Object.keys(TIPOS_CAJA).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => cambiar('tipo', t)}
              className={'border px-3 py-2 text-left text-sm ' + (datos.tipo === t ? 'border-acento bg-marca text-blanco' : 'border-tinta/10 hover:bg-tinta/5')}
            >
              {TIPOS_CAJA[t]}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <EnvolturaCampo etiqueta="Nombre">
          <input
            value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)}
            onBlur={(e) => cambiar('nombre', catalogo(e.target.value))}
            maxLength={80}
            placeholder={datos.tipo === 'BANCO' ? 'Ej. Bancolombia ahorros' : 'Ej. Caja 2'}
            className={clase}
          />
        </EnvolturaCampo>
        {datos.tipo === 'BANCO' && (
          <>
            <EnvolturaCampo etiqueta="Banco">
              <select value={datos.banco} onChange={(e) => cambiar('banco', e.target.value)} className={clase}>
                <option value="">Elija el banco</option>
                {(bancos.data || []).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </EnvolturaCampo>
            <EnvolturaCampo etiqueta="Número de cuenta">
              <input value={datos.numeroCuenta} onChange={(e) => cambiar('numeroCuenta', e.target.value)} maxLength={30} placeholder="Solo números y guiones" className={clase} />
            </EnvolturaCampo>
            <EnvolturaCampo etiqueta="Tipo de cuenta">
              <select value={datos.tipoCuenta} onChange={(e) => cambiar('tipoCuenta', e.target.value)} className={clase}>
                {Object.keys(TIPOS_CUENTA).map((t) => (
                  <option key={t} value={t}>
                    {TIPOS_CUENTA[t]}
                  </option>
                ))}
              </select>
            </EnvolturaCampo>
          </>
        )}
        {datos.tipo === 'CAJA_MENOR' && (
          <EnvolturaCampo etiqueta="Monto del fondo">
            <CampoDinero value={datos.montoFondo} onChange={(e) => cambiar('montoFondo', e.target.value)} className={clase} />
          </EnvolturaCampo>
        )}
      </div>
      {caja && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={datos.activa} onChange={(e) => cambiar('activa', e.target.checked)} className="accent-acento" />
          Activa
        </label>
      )}
      <div className="flex gap-2">
        <Boton icono="bi-check-lg" cargando={guardar.isPending} onClick={() => guardar.mutate()}>
          Guardar
        </Boton>
        <Boton variante="secundario" onClick={onListo}>
          Cancelar
        </Boton>
      </div>
    </section>
  )
}
