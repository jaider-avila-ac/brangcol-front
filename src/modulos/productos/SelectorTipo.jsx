import { tienePermiso, useSesion } from '../auth/useSesion'
import { TIPOS, tipoVisible } from './tipos'

export default function SelectorTipo({ valor, onCambiar, disabled }) {
  const { data: sesion } = useSesion()
  const marcado = tipoVisible(valor)
  // El tipo ya guardado siempre se ve, aunque hoy el plan no lo traiga
  const tipos = TIPOS.filter((t) => !t.permiso || tienePermiso(sesion, t.permiso) || t.valor === marcado)

  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
      {tipos.map((tipo) => (
        <button
          key={tipo.valor}
          type="button"
          disabled={disabled}
          onClick={() => {
            if (marcado !== tipo.valor) {
              onCambiar(tipo.valor)
            }
          }}
          className={
            'flex flex-col gap-1 border px-3 py-2.5 text-left ' +
            (marcado === tipo.valor ? 'border-acento bg-marca text-blanco' : 'border-tinta/10 bg-lienzo hover:border-acento')
          }
        >
          <span className="text-sm font-semibold">{tipo.texto}</span>
          <span className={'text-xs ' + (marcado === tipo.valor ? '' : 'text-tinta/55')}>{tipo.ayuda}</span>
        </button>
      ))}
    </div>
  )
}
