import { useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { RUTA_API } from '../../api/cliente'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { empresaApi } from './api'

const PARTES = [
  { id: 'encabezado', campo: 'membreteEncabezado', titulo: 'Encabezado', ayuda: 'Imagen ancha con su logo y sus datos. Si la sube, reemplaza el logo y los datos de la empresa en carta y media carta.' },
  { id: 'pie', campo: 'membretePie', titulo: 'Pie', ayuda: 'Imagen ancha para la parte de abajo (opcional).' },
]

// Membrete propio: imagenes de encabezado y pie. Se ajustan de alto para que el documento quepa en una pagina
export default function MembreteEmpresa({ plantilla, puedeEditar }) {
  return (
    <section className="flex flex-col gap-4 border border-azul/10 bg-blanco p-4">
      <div>
        <p className="font-semibold">Membrete</p>
        <p className="text-xs text-negro/55">PNG, JPG o WEBP de máximo 3 MB. Recomendado: 2000 x 300 píxeles para el encabezado.</p>
      </div>
      {PARTES.map((parte) => (
        <Parte key={parte.id} parte={parte} codigo={plantilla[parte.campo]} puedeEditar={puedeEditar} />
      ))}
    </section>
  )
}

function Parte({ parte, codigo, puedeEditar }) {
  const consultas = useQueryClient()
  const entrada = useRef(null)
  const alTerminar = (respuesta) => consultas.setQueryData(['documentos'], respuesta)
  const subir = useMutation({ mutationFn: (archivo) => empresaApi.subirMembrete(parte.id, archivo), onSuccess: alTerminar })
  const quitar = useMutation({ mutationFn: () => empresaApi.quitarMembrete(parte.id), onSuccess: alTerminar })
  const error = subir.error || quitar.error

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm font-medium">{parte.titulo}</p>
      <p className="text-xs text-negro/55">{parte.ayuda}</p>
      {codigo ? (
        <img src={RUTA_API + '/archivos/' + codigo} alt={'Membrete ' + parte.titulo} className="max-h-24 w-full border border-azul/10 bg-blanco object-contain" />
      ) : (
        <div className="flex h-16 items-center justify-center border border-dashed border-azul/10 text-xs text-negro/55">Sin imagen</div>
      )}
      {error && <Alerta>{error.message}</Alerta>}
      {puedeEditar && (
        <div className="flex gap-2">
          <Boton variante="secundario" icono="bi-upload" cargando={subir.isPending} onClick={() => entrada.current.click()}>
            {codigo ? 'Cambiar' : 'Subir'}
          </Boton>
          {codigo && (
            <Boton variante="secundario" icono="bi-trash" cargando={quitar.isPending} onClick={() => quitar.mutate()}>
              Quitar
            </Boton>
          )}
        </div>
      )}
      <input
        ref={entrada}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={(evento) => {
          if (evento.target.files[0]) {
            subir.mutate(evento.target.files[0])
          }
          evento.target.value = ''
        }}
      />
    </div>
  )
}
