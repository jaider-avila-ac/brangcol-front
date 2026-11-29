import { catalogo } from '../../config/normalizar'
import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { tesoreriaApi } from './api'
import { TIPOS_CAJA, TIPOS_CUENTA } from './textos'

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
  const clase = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <p className="font-semibold">{caja ? 'Editar ' + caja.nombre : 'Nueva caja o cuenta'}</p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {!caja && (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {Object.keys(TIPOS_CAJA).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => cambiar('tipo', t)}
              className={'border px-3 py-2 text-left text-sm ' + (datos.tipo === t ? 'border-marca bg-marca text-sobre-marca' : 'border-borde hover:bg-superficie-alt')}
            >
              {TIPOS_CAJA[t]}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <Campo etiqueta="Nombre">
          <input
            value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)}
            onBlur={(e) => cambiar('nombre', catalogo(e.target.value))}
            maxLength={80}
            placeholder={datos.tipo === 'BANCO' ? 'Ej. Bancolombia ahorros' : 'Ej. Caja 2'}
            className={clase}
          />
        </Campo>
        {datos.tipo === 'BANCO' && (
          <>
            <Campo etiqueta="Banco">
              <select value={datos.banco} onChange={(e) => cambiar('banco', e.target.value)} className={clase}>
                <option value="">Elija el banco</option>
                {(bancos.data || []).map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </Campo>
            <Campo etiqueta="Número de cuenta">
              <input value={datos.numeroCuenta} onChange={(e) => cambiar('numeroCuenta', e.target.value)} maxLength={30} placeholder="Solo números y guiones" className={clase} />
            </Campo>
            <Campo etiqueta="Tipo de cuenta">
              <select value={datos.tipoCuenta} onChange={(e) => cambiar('tipoCuenta', e.target.value)} className={clase}>
                {Object.keys(TIPOS_CUENTA).map((t) => (
                  <option key={t} value={t}>
                    {TIPOS_CUENTA[t]}
                  </option>
                ))}
              </select>
            </Campo>
          </>
        )}
        {datos.tipo === 'CAJA_MENOR' && (
          <Campo etiqueta="Monto del fondo">
            <CampoDinero value={datos.montoFondo} onChange={(e) => cambiar('montoFondo', e.target.value)} className={clase} />
          </Campo>
        )}
      </div>
      {caja && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={datos.activa} onChange={(e) => cambiar('activa', e.target.checked)} className="accent-marca" />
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

function Campo({ etiqueta, children }) {
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {etiqueta}
      {children}
    </label>
  )
}
