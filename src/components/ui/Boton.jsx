const VARIANTES = {
  primario: 'bg-azul text-blanco hover:bg-morado active:translate-y-px disabled:bg-azul/30',
  secundario: 'border border-azul/15 bg-blanco text-azul hover:border-morado hover:text-morado active:translate-y-px disabled:text-negro/40',
}

export default function Boton({ variante = 'primario', cargando = false, icono, children, className = '', ...props }) {
  return (
    <button
      type="button"
      disabled={cargando || props.disabled}
      className={
        'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed ' +
        VARIANTES[variante] +
        ' ' +
        className
      }
      {...props}
    >
      {cargando ? <i className="bi bi-arrow-repeat animate-spin" /> : icono && <i className={'bi ' + icono} />}
      {children}
    </button>
  )
}
