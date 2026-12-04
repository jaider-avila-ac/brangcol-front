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
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-azul/40 px-4 py-10" role="dialog" aria-modal="true">
      <div className={'flex w-full flex-col border border-azul/10 bg-blanco shadow-xl ' + ancho}>
        <div className="flex items-center justify-between border-b border-azul/10 px-4 py-3">
          <p className="font-semibold">{titulo}</p>
          <button type="button" onClick={onCerrar} className="px-1 text-negro/55 hover:text-negro" aria-label="Cerrar">
            <i className="bi bi-x-lg" />
          </button>
        </div>
        <div className="flex flex-col gap-4 p-4">{children}</div>
      </div>
    </div>
  )
}
