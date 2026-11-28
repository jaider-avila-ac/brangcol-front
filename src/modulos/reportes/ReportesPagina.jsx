import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Titulo from '../../components/ui/Titulo'
import { hoy } from '../ventas/textos'
import { reportesApi } from './api'
import TablaReporte from './TablaReporte'

const CLASE = 'border border-borde bg-superficie px-3 py-2 text-sm outline-none focus:border-marca'

// Informes: se elige uno, el periodo, y se ve en pantalla, se imprime o guarda en PDF o se descarga en Excel
export default function ReportesPagina() {
  const [parametros, setParametros] = useSearchParams()
  const disponibles = useQuery({ queryKey: ['reportes'], queryFn: reportesApi.disponibles, staleTime: 10 * 60 * 1000 })
  const elegido = parametros.get('ver') || 'finanzas'
  const desde = parametros.get('desde') || hoy().substring(0, 8) + '01'
  const hasta = parametros.get('hasta') || hoy()

  if (disponibles.isPending) {
    return <Cargando />
  }
  if (disponibles.isError) {
    return <Alerta>{disponibles.error.message}</Alerta>
  }
  const grupos = []
  for (const r of disponibles.data) {
    let grupo = grupos.find((g) => g.nombre === r.grupo)
    if (!grupo) {
      grupo = { nombre: r.grupo, reportes: [] }
      grupos.push(grupo)
    }
    grupo.reportes.push(r)
  }
  const definicion = disponibles.data.find((r) => r.nombre === elegido) || disponibles.data[0]

  function cambiar(cambios) {
    setParametros({ ver: definicion.nombre, desde, hasta, ...cambios })
  }

  return (
    <div className="flex flex-col gap-4">
      <Titulo descripcion="Elija un informe y el periodo. Puede verlo aquí, imprimirlo o guardarlo en PDF y descargarlo en Excel." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav className="flex flex-col gap-3 self-start border border-borde bg-superficie p-3">
          {grupos.map((g) => (
            <div key={g.nombre} className="flex flex-col">
              <p className="px-2 pb-1 text-xs font-semibold text-suave uppercase">{g.nombre}</p>
              {g.reportes.map((r) => (
                <button
                  key={r.nombre}
                  type="button"
                  onClick={() => cambiar({ ver: r.nombre })}
                  className={'px-2 py-1.5 text-left text-sm ' + (r.nombre === definicion.nombre ? 'bg-marca text-sobre-marca' : 'hover:bg-superficie-alt')}
                >
                  {r.titulo}
                </button>
              ))}
            </div>
          ))}
        </nav>
        <Informe definicion={definicion} desde={desde} hasta={hasta} onCambiar={cambiar} />
      </div>
    </div>
  )
}

function Informe({ definicion, desde, hasta, onCambiar }) {
  const tabla = useQuery({
    queryKey: ['reporte', definicion.nombre, definicion.conFechas ? desde : '', definicion.conFechas ? hasta : ''],
    queryFn: () => (definicion.conFechas ? reportesApi.generar(definicion.nombre, desde, hasta) : reportesApi.generar(definicion.nombre)),
    placeholderData: keepPreviousData,
  })
  const [descargando, setDescargando] = useState(false)
  const [error, setError] = useState(null)

  async function excel() {
    setDescargando(true)
    setError(null)
    try {
      await (definicion.conFechas ? reportesApi.excel(definicion.nombre, desde, hasta) : reportesApi.excel(definicion.nombre))
    } catch (e) {
      setError(e)
    } finally {
      setDescargando(false)
    }
  }

  function imprimir() {
    const rango = definicion.conFechas ? '&desde=' + desde + '&hasta=' + hasta : ''
    window.open('/imprimir/reporte/' + definicion.nombre + '?formato=CARTA' + rango, '_blank', 'noopener')
  }

  return (
    <section className="flex min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-lg font-semibold">{definicion.titulo}</p>
          <p className="text-sm text-suave">{definicion.descripcion}</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {definicion.conFechas && (
            <>
              <label className="flex flex-col gap-1 text-xs text-suave">
                Desde
                <input type="date" value={desde} max={hasta} onChange={(e) => onCambiar({ desde: e.target.value })} className={CLASE} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-suave">
                Hasta
                <input type="date" value={hasta} max={hoy()} onChange={(e) => onCambiar({ hasta: e.target.value })} className={CLASE} />
              </label>
            </>
          )}
          <Boton variante="secundario" icono="bi-file-earmark-pdf" onClick={imprimir}>
            PDF
          </Boton>
          <Boton icono="bi-file-earmark-excel" cargando={descargando} onClick={excel}>
            Excel
          </Boton>
        </div>
      </div>
      {error && <Alerta>{error.message}</Alerta>}
      {tabla.isPending && <Cargando />}
      {tabla.isError && <Alerta>{tabla.error.message}</Alerta>}
      {tabla.data && (
        <>
          <p className="text-xs text-suave">{tabla.data.subtitulo}</p>
          <TablaReporte tabla={tabla.data} />
        </>
      )}
    </section>
  )
}
