export default function Selector({ etiqueta, error, registro, id, opciones, vacio, ...props }) {
  return (
    <div className="flex flex-col gap-1">
      {etiqueta && (
        <label htmlFor={id} className="text-sm font-medium text-negro">
          {etiqueta}
        </label>
      )}
      <select id={id} className={'border bg-blanco px-3 py-2 text-sm outline-none focus:border-morado ' + (error ? 'border-morado' : 'border-azul/10')} {...registro} {...props}>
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
      {error && <span className="text-xs text-morado">{error}</span>}
    </div>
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
