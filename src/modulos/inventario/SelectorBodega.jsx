import { bodegasActivas, useBodegas } from './useBodegas'
import { CAMPO } from '../../components/ui/estilosCampo'

// todas: permite elegir todas las bodegas a la vez (valor vacio)
export default function SelectorBodega({ id, etiqueta, valor, onCambiar, excluir, todas }) {
  const bodegas = useBodegas()
  const opciones = bodegasActivas(bodegas.data).filter((b) => b.valor !== excluir)

  return (
    <div className="flex flex-col gap-1">
      {etiqueta && (
        <label htmlFor={id} className="text-sm font-medium">
          {etiqueta}
        </label>
      )}
      <select id={id} value={valor} onChange={(evento) => onCambiar(evento.target.value)} className={CAMPO}>
        <option value="">{todas ? 'Todas las bodegas' : 'Elija una bodega'}</option>
        {opciones.map((b) => (
          <option key={b.valor} value={b.valor}>
            {b.texto}
          </option>
        ))}
      </select>
    </div>
  )
}
