import { Link } from 'react-router'

// Bloque con titulo: ayuda corta y enlace para ver mas son opcionales
export default function Seccion({ titulo, ayuda, enlace, textoEnlace = 'Ver detalle', className = '', children }) {
  return (
    <section className={'flex flex-col gap-4 border border-tinta/10 bg-lienzo p-5 hover:border-tinta/20 ' + className}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-semibold text-titulo">{titulo}</p>
          {ayuda && <p className="text-xs text-tinta/55">{ayuda}</p>}
        </div>
        {enlace && (
          <Link to={enlace} className="group flex items-center gap-1 text-sm text-acento">
            {textoEnlace}
            <i className="ph-light ph-arrow-right group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
