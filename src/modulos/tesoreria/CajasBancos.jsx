import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { pesos } from '../../config/formato'
import { tesoreriaApi } from './api'
import FormularioCaja from './FormularioCaja'
import { TIPOS_CAJA, TIPOS_CUENTA } from './textos'

function detalle(c) {
  if (c.tipo === 'BANCO') {
    return c.banco + ' · ' + TIPOS_CUENTA[c.tipoCuenta] + ' ' + c.numeroCuenta
  }
  if (c.tipo === 'CAJA_MENOR' && c.montoFondo) {
    return 'Fondo de ' + pesos(c.montoFondo)
  }
  return TIPOS_CAJA[c.tipo]
}

// Donde esta el dinero de la empresa y cuanto hay en cada parte
export default function CajasBancos({ editable }) {
  const cajas = useQuery({ queryKey: ['cajas'], queryFn: tesoreriaApi.cajas })
  const [editando, setEditando] = useState(null)

  if (cajas.isPending) {
    return <Cargando />
  }
  if (cajas.isError) {
    return <Alerta>{cajas.error.message}</Alerta>
  }
  let total = 0
  for (const c of cajas.data) {
    if (c.activa) {
      total += Number(c.saldo)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-suave">
          Dinero en cajas y bancos: <strong className="text-texto">{pesos(total)}</strong>
        </p>
        {editable && !editando && (
          <Boton icono="bi-plus-lg" onClick={() => setEditando('nueva')}>
            Nueva caja o cuenta
          </Boton>
        )}
      </div>
      {editando && <FormularioCaja key={editando === 'nueva' ? 'nueva' : editando.codigo} caja={editando === 'nueva' ? null : editando} onListo={() => setEditando(null)} />}
      <div className="overflow-x-auto border border-borde bg-superficie">
        <table className="w-full text-sm">
          <thead className="bg-superficie-alt text-left text-suave">
            <tr>
              <th className="px-3 py-2 font-medium">Nombre</th>
              <th className="hidden px-3 py-2 font-medium md:table-cell">Detalle</th>
              <th className="px-3 py-2 text-right font-medium">Saldo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-borde">
            {cajas.data.map((c) => (
              <tr key={c.codigo} onClick={() => editable && setEditando(c)} className={(editable ? 'cursor-pointer hover:bg-superficie-alt ' : '') + (c.activa ? '' : 'text-suave')}>
                <td className="px-3 py-2">
                  <p className="font-medium">{c.nombre}</p>
                  <p className="text-xs text-suave">
                    {TIPOS_CAJA[c.tipo]}
                    {c.turnoAbierto && ' · turno abierto'}
                    {!c.activa && ' · inactiva'}
                  </p>
                </td>
                <td className="hidden px-3 py-2 md:table-cell">{detalle(c)}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap">{pesos(c.saldo)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
