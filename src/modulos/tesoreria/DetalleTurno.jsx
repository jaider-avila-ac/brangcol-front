import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { fechaHora, pesos } from '../../config/formato'
import { tesoreriaApi } from './api'
import ResultadoCierre from './ResultadoCierre'

// Un turno: datos, el dinero que entro y salio, y el conteo del cierre
export default function DetalleTurno() {
  const { codigo } = useParams()
  const turno = useQuery({ queryKey: ['turno', codigo], queryFn: () => tesoreriaApi.turno(codigo) })

  if (turno.isPending) {
    return <Cargando />
  }
  if (turno.isError) {
    return <Alerta>{turno.error.message}</Alerta>
  }
  const { turno: t, movimientos, arqueo } = turno.data
  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <Link to="/cajas?ver=turnos" className="text-sm text-morado hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 border border-azul/10 bg-blanco p-4 md:grid-cols-4">
        <Dato etiqueta="Caja" valor={t.cajaNombre} />
        <Dato etiqueta="Cajero" valor={t.cajero} />
        <Dato etiqueta="Abierto" valor={fechaHora(t.abiertoEn)} />
        <Dato etiqueta="Cerrado" valor={t.estado === 'ABIERTO' ? 'Sigue abierto' : fechaHora(t.cerradoEn)} />
        <Dato etiqueta="Base" valor={pesos(t.baseInicial)} />
        {t.observacion && (
          <div className="col-span-2 md:col-span-3">
            <Dato etiqueta="Nota" valor={t.observacion} />
          </div>
        )}
      </section>
      {t.estado === 'CERRADO' && <ResultadoCierre turno={t} />}

      <div className="overflow-x-auto border border-azul/10 bg-blanco">
        <table className="w-full text-sm">
          <thead className="bg-azul/5 text-left text-negro/55">
            <tr>
              <th className="px-3 py-2 font-medium">Hora</th>
              <th className="px-3 py-2 font-medium">Concepto</th>
              <th className="px-3 py-2 font-medium">Medio</th>
              <th className="px-3 py-2 text-right font-medium">Entró</th>
              <th className="px-3 py-2 text-right font-medium">Salió</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {movimientos.length === 0 && (
              <tr>
                <td colSpan="5" className="px-3 py-6 text-center text-negro/55">
                  No hubo movimientos de dinero en este turno
                </td>
              </tr>
            )}
            {movimientos.map((m, i) => (
              <tr key={i}>
                <td className="px-3 py-2 whitespace-nowrap">{fechaHora(m.fecha)}</td>
                <td className="px-3 py-2">{m.concepto}</td>
                <td className="px-3 py-2">
                  {m.medio}
                  {m.referencia && <span className="ml-1 text-xs text-negro/55">{m.referencia}</span>}
                </td>
                <td className="px-3 py-2 text-right">{m.sentido === 'ENTRADA' ? pesos(m.valor) : ''}</td>
                <td className="px-3 py-2 text-right">{m.sentido === 'SALIDA' ? pesos(m.valor) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {arqueo.length > 0 && (
        <section className="flex flex-col gap-2 border border-azul/10 bg-blanco p-4">
          <p className="font-semibold">Conteo del cierre</p>
          <ul className="grid max-w-md grid-cols-[auto_auto_1fr] gap-x-4 gap-y-1 text-sm">
            {arqueo.map((b) => (
              <li key={b.denominacion} className="contents">
                <span>{pesos(b.denominacion)}</span>
                <span className="text-negro/55">x {b.cantidad}</span>
                <span className="text-right">{pesos(b.denominacion * b.cantidad)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

function Dato({ etiqueta, valor }) {
  return (
    <div>
      <p className="text-xs text-negro/55">{etiqueta}</p>
      <p className="text-sm font-medium">{valor}</p>
    </div>
  )
}
