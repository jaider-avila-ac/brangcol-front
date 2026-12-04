const COLOR = { error: 'border-l-acento', exito: 'border-l-turquesa', info: 'border-l-titulo' }

const ICONOS = {
  error: 'bi-exclamation-circle',
  exito: 'bi-check-circle',
  info: 'bi-info-circle',
}

export default function Alerta({ tipo = 'error', children }) {
  return (
    <div className={'flex items-start gap-2 border border-l-4 border-tinta/10 bg-lienzo px-3 py-2.5 text-sm text-tinta ' + COLOR[tipo]} role="alert">
      <i className={'bi mt-0.5 ' + (tipo === 'error' ? 'text-acento ' : 'text-titulo ') + ICONOS[tipo]} />
      <span>{children}</span>
    </div>
  )
}
