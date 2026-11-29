// Tarjetas de la ficha: cada parte del producto con su check cuando ya esta completa
export default function TableroProducto({ secciones, activa, onElegir }) {
  const conCheck = secciones.filter((s) => s.completo !== null)
  const listos = conCheck.filter((s) => s.completo).length

  return (
    <div className="flex flex-col gap-2">
      <p className="text-sm text-suave">
        {listos} de {conCheck.length} listos. Complete lo demás cuando quiera.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {secciones.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onElegir(activa === s.id ? null : s.id)}
            className={'flex items-start gap-3 border p-3 text-left ' + (activa === s.id ? 'border-marca bg-superficie' : 'border-borde bg-superficie hover:bg-superficie-alt')}
          >
            <i className={'bi mt-0.5 ' + (s.completo === null ? s.icono + ' text-suave' : s.completo ? 'bi-check-circle-fill text-marca' : 'bi-circle text-suave')} />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm font-medium">
                {s.texto}
                {s.opcional && !s.completo && <span className="ml-1 text-xs font-normal text-suave">(opcional)</span>}
              </span>
              <span className="truncate text-xs text-suave">{s.detalle}</span>
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
