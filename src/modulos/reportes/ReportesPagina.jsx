import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import Paginacion from '../../components/ui/Paginacion'
import Titulo from '../../components/ui/Titulo'
import { hoy } from '../ventas/textos'
import { reportesApi } from './api'
import TablaReporte from './TablaReporte'

const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

// Informes: arriba el grupo y el informe (la tabla queda con todo el ancho); se elige el periodo y se ve,
// se imprime o guarda en PDF o se descarga en Excel
export default function ReportesPagina() {
  const [parametros, setParametros] = useSearchParams()
  const disponibles = useQuery({ queryKey: ['reportes'], queryFn: reportesApi.disponibles, staleTime: 10 * 60 * 1000 })
  const elegido = parametros.get('ver') || 'finanzas'
  const desde = parametros.get('desde') || hoy().substring(0, 8) + '01'
  const hasta = parametros.get('hasta') || hoy()
  const pagina = Math.max(Number(parametros.get('pagina')) || 1, 1) - 1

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
  const grupo = grupos.find((g) => g.reportes.includes(definicion))

  function cambiar(cambios) {
    setParametros({ ver: definicion.nombre, desde, hasta, ...cambios })
  }

  return (
    <div className="flex flex-col gap-4">
      <Titulo descripcion="Elija un informe y el periodo. Puede verlo aquí, imprimirlo o guardarlo en PDF y descargarlo en Excel." />
      <nav className="border border-azul/10 bg-blanco">
        <div className="flex overflow-x-auto border-b border-azul/10">
          {grupos.map((g) => (
            <button
              key={g.nombre}
              type="button"
              onClick={() => cambiar({ ver: g.reportes[0].nombre })}
              className={'shrink-0 border-b-2 px-4 py-2.5 text-sm ' + (g.nombre === grupo.nombre ? 'border-morado font-semibold text-morado' : 'border-transparent text-negro/55 hover:text-negro')}
            >
              {g.nombre}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1 p-2">
          {grupo.reportes.map((r) => (
            <button
              key={r.nombre}
              type="button"
              onClick={() => cambiar({ ver: r.nombre })}
              className={'px-3 py-1.5 text-sm ' + (r.nombre === definicion.nombre ? 'bg-azul text-blanco' : 'text-negro hover:bg-azul/5')}
            >
              {r.titulo}
            </button>
          ))}
        </div>
      </nav>
      <Informe definicion={definicion} desde={desde} hasta={hasta} pagina={pagina} onCambiar={cambiar} />
    </div>
  )
}

// En pantalla se ve una pagina; los totales son de todo el informe
function Informe({ definicion, desde, hasta, pagina, onCambiar }) {
  const tabla = useQuery({
    queryKey: ['reporte', definicion.nombre, definicion.conFechas ? desde : '', definicion.conFechas ? hasta : '', pagina],
    queryFn: () => (definicion.conFechas ? reportesApi.generar(definicion.nombre, desde, hasta, pagina) : reportesApi.generar(definicion.nombre, null, null, pagina)),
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
          <p className="text-sm text-negro/55">{definicion.descripcion}</p>
        </div>
        <div className="flex flex-wrap items-end gap-2">
          {definicion.conFechas && (
            <>
              <label className="flex flex-col gap-1 text-xs text-negro/55">
                Desde
                <input type="date" value={desde} max={hasta} onChange={(e) => onCambiar({ desde: e.target.value })} className={CLASE} />
              </label>
              <label className="flex flex-col gap-1 text-xs text-negro/55">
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
          <p className="text-xs text-negro/55">{tabla.data.subtitulo}</p>
          <TablaReporte tabla={tabla.data} />
          <Paginacion pagina={tabla.data.pagina} totalPaginas={tabla.data.totalPaginas} total={tabla.data.totalFilas} onCambiar={(p) => onCambiar({ pagina: p + 1 })} />
        </>
      )}
    </section>
  )
}
