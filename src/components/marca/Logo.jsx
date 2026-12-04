import { ASTERISCO, B, BRANG, CAJA_ISOTIPO, CAJA_LOGO, CAJA_LOGO_SIN_LEMA, COL, LEMA, LLAVE } from './trazosLogo'

// Partes del isotipo; sobre fondo azul la llave va en blanco, como en el manual de marca
function PartesIsotipo({ fondo }) {
  return (
    <>
      <path d={B} className="fill-morado" />
      <path d={LLAVE} className={fondo === 'oscuro' ? 'fill-blanco' : 'fill-titulo'} />
      <path d={ASTERISCO} className="fill-turquesa" />
    </>
  )
}

// Isotipo de BrangCol. fondo: 'claro' (sobre blanco) u 'oscuro' (sobre azul)
export function Isotipo({ fondo = 'claro', className = 'h-8 w-auto' }) {
  return (
    <svg viewBox={CAJA_ISOTIPO} className={className} role="img" aria-label="BrangCol">
      <PartesIsotipo fondo={fondo} />
    </svg>
  )
}

// Logo completo: isotipo, "brangCol" y, si se pide, "Software Control Financiero"
export default function Logo({ fondo = 'claro', conLema = false, className = 'h-10 w-auto' }) {
  return (
    <svg viewBox={conLema ? CAJA_LOGO : CAJA_LOGO_SIN_LEMA} className={className} role="img" aria-label="BrangCol">
      <PartesIsotipo fondo={fondo} />
      <path d={BRANG} className={fondo === 'oscuro' ? 'fill-blanco' : 'fill-titulo'} />
      <path d={COL} className="fill-morado" />
      {conLema && <path d={LEMA} className="fill-morado" />}
    </svg>
  )
}
