const VARIANTES = {
  primario: { base: 'bg-marca text-blanco hover:bg-morado', apagado: 'disabled:bg-marca/40' },
  secundario: { base: 'border border-tinta/15 bg-lienzo text-titulo hover:border-acento hover:text-acento', apagado: 'disabled:text-tinta/40' },
}

// Mientras espera queda bloqueado (sin doble clic) y conserva su color; el cargador es el precargador global
export default function Boton({ variante = 'primario', cargando = false, disabled = false, icono, children, className = '', ...props }) {
  const v = VARIANTES[variante]
  const estado = cargando ? 'cursor-wait' : 'active:translate-y-px disabled:cursor-not-allowed ' + v.apagado
  return (
    <button
      type="button"
      {...props}
      disabled={cargando || disabled}
      className={'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium ' + v.base + ' ' + estado + ' ' + className}
    >
      {icono && <i className={'bi ' + icono} />}
      {children}
    </button>
  )
}
