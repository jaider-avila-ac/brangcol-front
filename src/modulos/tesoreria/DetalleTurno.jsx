import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Cargando from '../../components/ui/Cargando'
import { fechaHora, pesos } from '../../config/formato'
import { tesoreriaApi } from './api'
import ResultadoCierre from './ResultadoCierre'
import Dato from '../../components/ui/Dato'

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
      <Link to="/cajas?ver=turnos" className="text-sm text-acento hover:underline">
        <i className="bi bi-arrow-left" /> Volver
      </Link>
      <section className="grid grid-cols-2 gap-4 caja md:grid-cols-4">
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

      <div className="overflow-x-auto border border-tinta/10 bg-lienzo">
        <table className="w-full text-sm">
          <thead>
            <tr>
              <th>Hora</th>
              <th>Concepto</th>
              <th>Medio</th>
              <th className="text-right">Entró</th>
              <th className="text-right">Salió</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-tinta/10">
            {movimientos.length === 0 && (
              <tr>
                <td colSpan="5" className="px-3 py-6 text-center text-tinta/55">
                  No hubo movimientos de dinero en este turno
                </td>
              </tr>
            )}
            {movimientos.map((m, i) => (
              <tr key={i}>
                <td className="whitespace-nowrap">{fechaHora(m.fecha)}</td>
                <td>{m.concepto}</td>
                <td>
                  {m.medio}
                  {m.referencia && <span className="ml-1 text-xs text-tinta/55">{m.referencia}</span>}
                </td>
                <td className="text-right">{m.sentido === 'ENTRADA' ? pesos(m.valor) : ''}</td>
                <td className="text-right">{m.sentido === 'SALIDA' ? pesos(m.valor) : ''}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {arqueo.length > 0 && (
        <section className="flex flex-col gap-2 caja">
          <p className="font-semibold">Conteo del cierre</p>
          <ul className="grid max-w-md grid-cols-[auto_auto_1fr] gap-x-4 gap-y-1 text-sm">
            {arqueo.map((b) => (
              <li key={b.denominacion} className="contents">
                <span>{pesos(b.denominacion)}</span>
                <span className="text-tinta/55">x {b.cantidad}</span>
                <span className="text-right">{pesos(b.denominacion * b.cantidad)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}

