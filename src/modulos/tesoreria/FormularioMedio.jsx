import { catalogo } from '../../config/normalizar'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { tesoreriaApi } from './api'

// Crear o editar un medio de pago y decir a que cuenta llega ese dinero
export default function FormularioMedio({ medio, onListo }) {
  const consultas = useQueryClient()
  const tipos = useQuery({ queryKey: ['medios', 'dian'], queryFn: tesoreriaApi.mediosDian, staleTime: Infinity })
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas })
  const [datos, setDatos] = useState({
    nombre: medio ? medio.nombre : '',
    medioDian: medio ? medio.medioDian : '47',
    cuenta: medio && medio.cuenta ? medio.cuenta : '',
    requiereReferencia: medio ? medio.requiereReferencia : false,
    activo: medio ? medio.activo : true,
  })
  const guardar = useMutation({
    mutationFn: () => (medio ? tesoreriaApi.actualizarMedio(medio.codigo, datos) : tesoreriaApi.crearMedio(datos)),
    onSuccess: (lista) => {
      consultas.setQueryData(['medios'], lista)
      onListo()
    },
  })
  const cambiar = (campo, valor) => setDatos({ ...datos, [campo]: valor })
  const clase = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'
  const cuentas = (cajas.data || []).filter((c) => c.activa && c.tipo !== 'CAJA_POS')

  return (
    <section className="flex flex-col gap-3 border border-borde bg-superficie p-4">
      <p className="font-semibold">{medio ? 'Editar ' + medio.nombre : 'Nuevo medio de pago'}</p>
      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        <label className="flex flex-col gap-1 text-sm font-medium">
          Nombre
          <input
            value={datos.nombre}
            onChange={(e) => cambiar('nombre', e.target.value)}
            onBlur={(e) => cambiar('nombre', catalogo(e.target.value))}
            maxLength={40}
            placeholder="Ej. Bold, Nequi"
            className={clase}
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Tipo
          <select value={datos.medioDian} onChange={(e) => cambiar('medioDian', e.target.value)} className={clase}>
            {(tipos.data || []).map((t) => (
              <option key={t.codigo} value={t.codigo}>
                {t.nombre}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          El dinero llega a
          <select value={datos.cuenta} onChange={(e) => cambiar('cuenta', e.target.value)} className={clase}>
            <option value="">La caja del turno o se elige al cobrar</option>
            {cuentas.map((c) => (
              <option key={c.codigo} value={c.codigo}>
                {c.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="flex flex-wrap gap-4 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={datos.requiereReferencia} onChange={(e) => cambiar('requiereReferencia', e.target.checked)} className="accent-marca" />
          Pedir número de referencia al cobrar
        </label>
        {medio && (
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={datos.activo} onChange={(e) => cambiar('activo', e.target.checked)} className="accent-marca" />
            Activo
          </label>
        )}
      </div>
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
