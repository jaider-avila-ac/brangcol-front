import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { tesoreriaApi } from './api'
import FormularioConcepto from './FormularioConcepto'

// Para que se usa el dinero que entra y sale; cada concepto va a una cuenta contable
export default function Conceptos({ editable }) {
  const conceptos = useQuery({ queryKey: ['conceptos'], queryFn: tesoreriaApi.conceptos })
  const [tipo, setTipo] = useState('EGRESO')
  const [editando, setEditando] = useState(null)

  if (conceptos.isPending) {
    return <Cargando />
  }
  if (conceptos.isError) {
    return <Alerta>{conceptos.error.message}</Alerta>
  }
  const delTipo = conceptos.data.filter((c) => c.tipo === tipo)
  const categorias = delTipo.filter((c) => c.esAgrupador)
  const sueltos = delTipo.filter((c) => !c.esAgrupador && !c.padre)

  function fila(c, sangria) {
    return (
      <li key={c.codigo} onClick={() => editable && !c.sistema && setEditando(c)} className={'flex items-center gap-3 px-3 py-2 text-sm ' + (sangria ? 'pl-8 ' : '') + (editable && !c.sistema ? 'cursor-pointer hover:bg-superficie-alt ' : '') + (c.activo ? '' : 'text-suave')}>
        <span className={'flex-1 ' + (c.esAgrupador ? 'font-semibold' : '')}>
          {c.nombre}
          {c.sistema && <span className="ml-2 text-xs text-suave">del sistema</span>}
          {!c.activo && <span className="ml-2 text-xs">(inactivo)</span>}
        </span>
        {!c.esAgrupador && <span className="text-xs text-suave">{c.cuentaContable ? c.cuentaContable + ' · ' + c.cuentaContableNombre : 'Sin cuenta'}</span>}
      </li>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex">
          {[['EGRESO', 'Gastos'], ['INGRESO', 'Ingresos']].map(([valor, texto]) => (
            <button key={valor} type="button" onClick={() => { setTipo(valor); setEditando(null) }} className={'border px-4 py-2 text-sm ' + (tipo === valor ? 'border-marca bg-marca text-sobre-marca' : 'border-borde bg-superficie hover:bg-superficie-alt')}>
              {texto}
            </button>
          ))}
        </div>
        {editable && !editando && (
          <Boton icono="bi-plus-lg" onClick={() => setEditando('nuevo')}>
            {tipo === 'INGRESO' ? 'Nuevo ingreso' : 'Nuevo gasto'}
          </Boton>
        )}
      </div>
      {editando && (
        <FormularioConcepto key={editando === 'nuevo' ? 'nuevo-' + tipo : editando.codigo} concepto={editando === 'nuevo' ? null : editando} tipo={tipo} categorias={categorias.filter((c) => c.activo)} onListo={() => setEditando(null)} />
      )}
      <ul className="divide-y divide-borde border border-borde bg-superficie">
        {categorias.map((cat) => (
          <li key={cat.codigo}>
            <ul className="divide-y divide-borde">
              {fila(cat, false)}
              {delTipo.filter((c) => c.padre === cat.codigo).map((c) => fila(c, true))}
            </ul>
          </li>
        ))}
        {sueltos.map((c) => fila(c, false))}
      </ul>
    </div>
  )
}
