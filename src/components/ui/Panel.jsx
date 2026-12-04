import { Link } from 'react-router'

// Seccion de un tablero: titulo, enlace opcional para ver mas y su contenido
export default function Panel({ titulo, enlace, textoEnlace = 'Ver detalle', className = '', children }) {
  return (
    <section className={'flex flex-col gap-4 border border-azul/10 bg-blanco p-5 hover:border-azul/20 ' + className}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <p className="font-semibold text-azul">{titulo}</p>
        {enlace && (
          <Link to={enlace} className="group flex items-center gap-1 text-sm text-morado">
            {textoEnlace}
            <i className="ph-light ph-arrow-right group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
