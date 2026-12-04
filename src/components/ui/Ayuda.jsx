import { useEffect, useState } from 'react'
import { AYUDAS } from '../../config/ayudas'

// Icono de informacion: al presionarlo abre a la derecha la explicacion del tema.
// Los textos viven en config/ayudas.js para usarlos en cualquier pantalla.
export default function Ayuda({ tema }) {
  const [abierta, setAbierta] = useState(false)
  const ayuda = AYUDAS[tema]
  if (!ayuda) {
    return null
  }
  return (
    <>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          setAbierta(true)
        }}
        className="inline-flex items-center px-1 text-tinta/55 hover:text-acento"
        aria-label={'Ayuda: ' + ayuda.titulo}
        title="Ver ayuda"
      >
        <i className="bi bi-info-circle" />
      </button>
      {abierta && <PanelAyuda ayuda={ayuda} onCerrar={() => setAbierta(false)} />}
    </>
  )
}

function PanelAyuda({ ayuda, onCerrar }) {
  useEffect(() => {
    function tecla(evento) {
      if (evento.key === 'Escape') {
        onCerrar()
      }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onCerrar])

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-negro/50" onClick={onCerrar} role="dialog" aria-modal="true">
      <aside className="flex h-full w-full max-w-sm flex-col border-l border-tinta/10 bg-lienzo shadow-xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-tinta/10 px-4 py-3">
          <p className="flex items-center gap-2 font-semibold">
            <i className="bi bi-info-circle text-acento" />
            {ayuda.titulo}
          </p>
          <button type="button" onClick={onCerrar} className="px-1 text-tinta/55 hover:text-tinta" aria-label="Cerrar">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="flex flex-col gap-4 overflow-y-auto p-4 text-sm">
          {ayuda.partes.map((p) => (
            <div key={p.subtitulo} className="flex flex-col gap-1">
              <p className="font-medium">{p.subtitulo}</p>
              <p>{p.texto}</p>
            </div>
          ))}
        </div>
      </aside>
    </div>
  )
}
