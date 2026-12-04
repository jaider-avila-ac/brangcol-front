import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { empresaApi } from './api'
import MembreteEmpresa from './MembreteEmpresa'

const DISENOS = [
  { id: 'CLASICO', texto: 'Clásico', ayuda: 'Encabezado de la tabla en azul' },
  { id: 'FRANJA', texto: 'Franja', ayuda: 'Banda azul con el nombre del documento' },
  { id: 'LINEA', texto: 'Línea', ayuda: 'Mínimo, solo líneas finas' },
]

const FORMATOS = [
  { valor: 'TIRILLA', texto: 'Tirilla (80 mm)' },
  { valor: 'MEDIA_CARTA', texto: 'Media carta' },
  { valor: 'CARTA', texto: 'Carta' },
]

const CLASE = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

// Como se ven las facturas y cotizaciones impresas
export default function DocumentosEmpresa({ puedeEditar }) {
  const documentos = useQuery({ queryKey: ['documentos'], queryFn: empresaApi.documentos })
  if (documentos.isPending) {
    return <Cargando />
  }
  if (documentos.isError) {
    return <Alerta>{documentos.error.message}</Alerta>
  }
  return <Formulario inicial={documentos.data} puedeEditar={puedeEditar} />
}

function Formulario({ inicial, puedeEditar }) {
  const consultas = useQueryClient()
  const [datos, setDatos] = useState({
    diseno: inicial.diseno,
    mensaje: inicial.mensaje || '',
    impresionVentaRapida: inicial.impresionVentaRapida,
    impresionFactura: inicial.impresionFactura,
  })
  const guardar = useMutation({
    mutationFn: () => empresaApi.actualizarDocumentos(datos),
    onSuccess: (respuesta) => consultas.setQueryData(['documentos'], respuesta),
  })

  return (
    <div className="flex max-w-4xl flex-col gap-4">
      <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
        <p className="font-semibold">Diseño</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {DISENOS.map((d) => (
            <button
              key={d.id}
              type="button"
              disabled={!puedeEditar}
              onClick={() => setDatos({ ...datos, diseno: d.id })}
              className={'flex flex-col gap-2 border p-3 text-left ' + (datos.diseno === d.id ? 'border-morado' : 'border-azul/10 hover:bg-azul/5')}
            >
              <Muestra diseno={d.id} />
              <span className="text-sm font-medium">{d.texto}</span>
              <span className="text-xs text-negro/55">{d.ayuda}</span>
            </button>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
        <div>
          <p className="font-semibold">Mensaje al pie</p>
          <p className="text-xs text-negro/55">Una frase o los canales de pago (Nequi, cuenta bancaria). Los datos de la empresa ya salen arriba, no hace falta repetirlos.</p>
        </div>
        <textarea value={datos.mensaje} onChange={(e) => setDatos({ ...datos, mensaje: e.target.value })} disabled={!puedeEditar} maxLength={500} rows={3} placeholder="Ej. Pague por Nequi al 300 123 4567 o a la cuenta de ahorros Bancolombia 123-456789-00" className={CLASE} />
      </section>

      <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
        <p className="font-semibold">Tamaño de impresión</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-sm font-medium">
            Venta rápida
            <select value={datos.impresionVentaRapida} disabled={!puedeEditar} onChange={(e) => setDatos({ ...datos, impresionVentaRapida: e.target.value })} className={CLASE}>
              {FORMATOS.map((f) => (
                <option key={f.valor} value={f.valor}>
                  {f.texto}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">
            Facturas
            <select value={datos.impresionFactura} disabled={!puedeEditar} onChange={(e) => setDatos({ ...datos, impresionFactura: e.target.value })} className={CLASE}>
              {FORMATOS.map((f) => (
                <option key={f.valor} value={f.valor}>
                  {f.texto}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="text-xs text-negro/55">Las cotizaciones salen en carta. Desde cada documento puede elegir otro tamaño o guardarlo en PDF.</p>
      </section>

      {guardar.isError && <Alerta>{guardar.error.message}</Alerta>}
      {guardar.isSuccess && <Alerta tipo="exito">Cambios guardados</Alerta>}
      {puedeEditar && (
        <div>
          <Boton icono="bi-check-lg" cargando={guardar.isPending} onClick={() => guardar.mutate()}>
            Guardar
          </Boton>
        </div>
      )}

      <MembreteEmpresa plantilla={inicial} puedeEditar={puedeEditar} />
    </div>
  )
}

// Miniatura del diseno, con los mismos dos azules
function Muestra({ diseno }) {
  return (
    <div className="flex h-20 flex-col gap-1 border border-azul/10 bg-blanco p-2">
      {diseno === 'FRANJA' && <div className="h-3 bg-azul" />}
      {diseno !== 'FRANJA' && <div className="h-2 w-1/3 bg-azul/20" />}
      <div className={'h-2 ' + (diseno === 'CLASICO' ? 'bg-azul' : diseno === 'FRANJA' ? 'bg-azul/10' : 'border-b-2 border-azul')} />
      <div className="h-1 bg-azul/10" />
      <div className="h-1 bg-azul/10" />
      <div className="ml-auto h-2 w-1/3 border-t-2 border-azul" />
    </div>
  )
}
