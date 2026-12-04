// Tablero del producto: arriba si ya se puede vender y el siguiente paso; abajo cada parte con su estado.
// Solo dice que no se puede vender cuando algo de verdad lo impide (bloquea); lo demas se recomienda.
export default function TableroProducto({ producto, secciones, activa, onElegir }) {
  const necesarias = secciones.filter((s) => s.completo !== null && !s.opcional)
  const bloqueos = necesarias.filter((s) => !s.completo && s.bloquea)
  const opcionales = secciones.filter((s) => s.completo !== null && s.opcional)
  const historial = secciones.filter((s) => s.completo === null && s.id !== 'compras')
  const listas = necesarias.filter((s) => s.completo).length
  const siguiente = bloqueos[0] || necesarias.find((s) => !s.completo)
  const uso = producto.seVende ? 'vender' : 'usar'
  const elegir = (id) => onElegir(activa === id ? null : id)

  return (
    <div className="flex flex-col gap-6">
      <section className="border border-tinta/10 bg-lienzo">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5 pb-4">
          <div>
            {bloqueos.length === 0 ? (
              <p className="flex items-center gap-2 font-medium text-acento">
                <i className="ph-fill ph-check-circle text-xl" /> Ya se puede {uso}
              </p>
            ) : (
              <p className="flex items-center gap-2 font-medium">
                <i className="ph-light ph-warning-circle text-xl" /> Todavía no se puede {uso}
              </p>
            )}
            <p className="mt-1 text-sm text-tinta/55">
              Lo principal: {listas} de {necesarias.length} completos
            </p>
          </div>
          {siguiente && (
            <div className="flex flex-wrap items-center gap-4">
              <div className="sm:text-right">
                <p className="text-sm">
                  {siguiente.bloquea ? 'Falta' : 'Recomendado'}: <span className="font-semibold">{siguiente.texto}</span>
                </p>
                <p className="text-xs text-tinta/55">Mientras falte: {siguiente.efecto}</p>
              </div>
              <button type="button" onClick={() => onElegir(siguiente.id)} className="flex items-center gap-2 bg-marca px-4 py-2 text-sm text-blanco hover:bg-morado">
                Completar <i className="ph-light ph-arrow-right" />
              </button>
            </div>
          )}
        </div>
        <div className="flex gap-1 px-5 pb-5">
          {necesarias.map((s) => (
            <span key={s.id} title={s.texto} className={'h-1 flex-1 ' + (s.completo ? 'bg-marca' : 'bg-tinta/10')} />
          ))}
        </div>
      </section>

      <Grupo titulo="Lo principal">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {necesarias.map((s) => (
            <Tarjeta key={s.id} seccion={s} activa={activa === s.id} onElegir={elegir} />
          ))}
        </div>
      </Grupo>

      {opcionales.length > 0 && (
        <Grupo titulo="Opcional" ayuda="No afecta la venta">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {opcionales.map((s) => (
              <Tarjeta key={s.id} seccion={s} activa={activa === s.id} onElegir={elegir} compacta />
            ))}
          </div>
        </Grupo>
      )}

      {historial.length > 0 && (
        <div className="flex flex-wrap gap-5 text-sm">
          {historial.map((s) => (
            <button key={s.id} type="button" onClick={() => elegir(s.id)} className={'flex items-center gap-2 hover:text-acento ' + (activa === s.id ? 'text-acento' : 'text-tinta/55')}>
              <i className={'ph-light text-lg ' + s.icono} /> {s.texto}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function Grupo({ titulo, ayuda, children }) {
  return (
    <section className="flex flex-col gap-3">
      <p className="text-xs tracking-wider text-tinta/55 uppercase">
        {titulo}
        {ayuda && <span className="ml-2 tracking-normal normal-case">· {ayuda}</span>}
      </p>
      {children}
    </section>
  )
}

// Una parte del producto: icono, nombre, resumen y si ya esta completa
function Tarjeta({ seccion, activa, onElegir, compacta }) {
  const s = seccion
  return (
    <button
      type="button"
      onClick={() => onElegir(s.id)}
      className={
        'group flex items-start gap-3 border-t-2 border-r border-b border-l bg-lienzo text-left transition-colors ' +
        (compacta ? 'p-3 ' : 'p-4 ') +
        (activa ? 'border-t-acento border-r-tinta/10 border-b-tinta/10 border-l-tinta/10' : 'border-t-transparent border-r-tinta/10 border-b-tinta/10 border-l-tinta/10 hover:border-t-acento')
      }
    >
      <i className={'ph-light shrink-0 ' + s.icono + (compacta ? ' text-xl ' : ' text-2xl ') + (s.completo ? 'text-acento' : 'text-tinta/55')} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={compacta ? 'text-sm' : 'font-medium'}>{s.texto}</span>
        <span className={'truncate text-xs ' + (!s.completo && s.bloquea ? 'text-acento' : 'text-tinta/55')}>{!s.completo && s.bloquea ? 'Falta · ' + s.efecto.toLowerCase() : s.detalle}</span>
      </span>
      <i className={'shrink-0 ' + (s.completo ? 'ph-fill ph-check-circle text-lg text-acento' : 'ph-light ph-circle text-lg text-titulo/25 group-hover:text-acento')} />
    </button>
  )
}
