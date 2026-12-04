const COLOR = { error: 'border-l-morado', exito: 'border-l-turquesa', info: 'border-l-azul' }

const ICONOS = {
  error: 'bi-exclamation-circle',
  exito: 'bi-check-circle',
  info: 'bi-info-circle',
}

export default function Alerta({ tipo = 'error', children }) {
  return (
    <div className={'flex items-start gap-2 border border-l-4 border-azul/10 bg-blanco px-3 py-2.5 text-sm text-negro ' + COLOR[tipo]} role="alert">
      <i className={'bi mt-0.5 ' + (tipo === 'error' ? 'text-morado ' : 'text-azul ') + ICONOS[tipo]} />
      <span>{children}</span>
    </div>
  )
}
