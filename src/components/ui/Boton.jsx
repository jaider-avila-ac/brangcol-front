import IconoCarga from './IconoCarga'

const VARIANTES = {
  primario: 'bg-marca text-blanco hover:bg-morado active:translate-y-px disabled:bg-marca/40',
  secundario: 'border border-tinta/15 bg-lienzo text-titulo hover:border-acento hover:text-acento active:translate-y-px disabled:text-tinta/40',
}

export default function Boton({ variante = 'primario', cargando = false, icono, children, className = '', ...props }) {
  return (
    <button
      type="button"
      disabled={cargando || props.disabled}
      className={'inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium disabled:cursor-not-allowed ' + VARIANTES[variante] + ' ' + className}
      {...props}
    >
      <IconoCarga cargando={cargando} icono={icono} color={variante === 'primario' ? 'fill-turquesa' : 'fill-acento'} />
      {children}
    </button>
  )
}
