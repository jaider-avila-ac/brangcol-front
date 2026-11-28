import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { empresaApi } from './api'

const CAMPO = 'border border-borde bg-superficie px-2 py-1 text-sm outline-none focus:border-marca'

// Prefijo, numero siguiente y digitos de cada documento (FV-000006)
export default function Numeraciones({ puedeEditar }) {
  const numeraciones = useQuery({ queryKey: ['numeraciones'], queryFn: empresaApi.numeraciones })
  if (numeraciones.isPending) {
    return <Cargando />
  }
  if (numeraciones.isError) {
    return <Alerta>{numeraciones.error.message}</Alerta>
  }
  return (
    <div className="flex max-w-5xl flex-col gap-3">
      <p className="text-sm text-suave">
        Cada documento toma su número de aquí. El número siguiente solo avanza; para volver a empezar cambie también el prefijo. Los dígitos rellenan con ceros a la izquierda (6 dígitos: FV-000006). Déjelo vacío para no rellenar.
      </p>
      <div className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Documento</th>
              <th className="px-3 py-2 font-medium">Prefijo</th>
              <th className="px-3 py-2 font-medium">Número siguiente</th>
              <th className="px-3 py-2 font-medium">Dígitos</th>
              <th className="px-3 py-2 font-medium">Saldrá así</th>
              {puedeEditar && <th className="px-3 py-2" />}
            </tr>
          </thead>
          <tbody>
            {numeraciones.data.map((n) => (
              <Fila key={n.codigo + n.siguiente + n.prefijo + n.digitos} numeracion={n} puedeEditar={puedeEditar && !n.conResolucion} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function Fila({ numeracion: n, puedeEditar }) {
  const consultas = useQueryClient()
  const [datos, setDatos] = useState({ prefijo: n.prefijo || '', siguiente: String(n.siguiente), digitos: n.digitos ? String(n.digitos) : '' })
  const guardar = useMutation({
    mutationFn: () =>
      empresaApi.actualizarNumeracion(n.codigo, {
        prefijo: datos.prefijo.trim().toUpperCase() || null,
        siguiente: Number(datos.siguiente),
        digitos: datos.digitos === '' ? null : Number(datos.digitos),
      }),
    onSuccess: (lista) => consultas.setQueryData(['numeraciones'], lista),
  })
  const cambiado = datos.prefijo !== (n.prefijo || '') || datos.siguiente !== String(n.siguiente) || datos.digitos !== (n.digitos ? String(n.digitos) : '')

  return (
    <tr className="border-t border-borde align-top">
      <td className="px-3 py-2">
        <p>{n.tipoNombre}</p>
        {n.conResolucion && <p className="text-xs text-suave">Sale de la resolución DIAN</p>}
        {guardar.isError && <p className="text-xs text-marca">{guardar.error.message}</p>}
      </td>
      <td className="px-3 py-2">
        <input value={datos.prefijo} onChange={(e) => setDatos({ ...datos, prefijo: e.target.value.toUpperCase() })} disabled={!puedeEditar} maxLength={10} className={CAMPO + ' w-24'} />
      </td>
      <td className="px-3 py-2">
        <input type="number" min={1} value={datos.siguiente} onChange={(e) => setDatos({ ...datos, siguiente: e.target.value })} disabled={!puedeEditar} className={CAMPO + ' w-28'} />
      </td>
      <td className="px-3 py-2">
        <input type="number" min={1} max={12} value={datos.digitos} onChange={(e) => setDatos({ ...datos, digitos: e.target.value })} disabled={!puedeEditar} className={CAMPO + ' w-20'} />
      </td>
      <td className="px-3 py-2 font-medium">{ejemplo(datos)}</td>
      {puedeEditar && (
        <td className="px-3 py-2 text-right">
          <Boton variante="secundario" onClick={() => guardar.mutate()} cargando={guardar.isPending} disabled={!cambiado || datos.siguiente === ''}>
            Guardar
          </Boton>
        </td>
      )}
    </tr>
  )
}

function ejemplo(d) {
  const numero = String(d.siguiente || '')
  const digitos = Number(d.digitos || 0)
  return d.prefijo + (digitos > numero.length ? numero.padStart(digitos, '0') : numero)
}
