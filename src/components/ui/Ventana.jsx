import { useEffect } from 'react'

// Ventana emergente sobre la pantalla; se cierra con Escape o con la X
export default function Ventana({ titulo, ancho = 'max-w-2xl', onCerrar, children }) {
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
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-negro/50 px-4 py-10" role="dialog" aria-modal="true">
      <div className={'flex w-full flex-col border border-tinta/10 bg-lienzo shadow-xl ' + ancho}>
        <div className="flex items-center justify-between border-b border-tinta/10 px-4 py-3">
          <p className="font-semibold">{titulo}</p>
          <button type="button" onClick={onCerrar} className="px-1 text-tinta/55 hover:text-tinta" aria-label="Cerrar">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="flex flex-col gap-4 p-4">{children}</div>
      </div>
    </div>
  )
}
