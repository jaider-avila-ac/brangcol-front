import EnvolturaCampo from './EnvolturaCampo'
import { campoConError } from './estilosCampo'

export default function Selector({ etiqueta, error, registro, id, opciones, vacio, ...props }) {
  return (
    <EnvolturaCampo id={id} etiqueta={etiqueta} error={error}>
      <select id={id} className={campoConError(error)} {...registro} {...props}>
        {vacio && <option value="">{vacio}</option>}
        {agrupar(opciones).map(([grupo, lista]) =>
          grupo ? (
            <optgroup key={grupo} label={grupo}>
              {lista.map((opcion) => (
                <option key={opcion.valor} value={opcion.valor}>
                  {opcion.texto}
                </option>
              ))}
            </optgroup>
          ) : (
            lista.map((opcion) => (
              <option key={opcion.valor} value={opcion.valor}>
                {opcion.texto}
              </option>
            ))
          ),
        )}
      </select>
    </EnvolturaCampo>
  )
}

// Opciones con "grupo" se muestran en grupos, en el orden en que llegan
function agrupar(opciones) {
  const grupos = []
  for (const opcion of opciones) {
    const ultimo = grupos[grupos.length - 1]
    if (ultimo && ultimo[0] === (opcion.grupo || null)) {
      ultimo[1].push(opcion)
    } else {
      grupos.push([opcion.grupo || null, [opcion]])
    }
  }
  return grupos
}
