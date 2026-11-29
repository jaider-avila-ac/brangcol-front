// Tablero del producto: arriba cuanto falta para vender y el siguiente paso; abajo cada parte con su estado.
// Lo obligatorio va primero y separado de lo opcional, para ver de un vistazo que falta.
export default function TableroProducto({ producto, secciones, activa, onElegir }) {
  const necesarias = secciones.filter((s) => s.completo !== null && !s.opcional)
  const opcionales = secciones.filter((s) => s.completo !== null && s.opcional)
  const historial = secciones.filter((s) => s.completo === null)
  const listas = necesarias.filter((s) => s.completo).length
  const siguiente = necesarias.find((s) => !s.completo)
  const uso = producto.seVende ? 'vender' : 'usar'
  const elegir = (id) => onElegir(activa === id ? null : id)

  return (
    <div className="flex flex-col gap-6">
      <section className="border border-borde bg-superficie">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 pt-5 pb-4">
          <div>
            <p className="text-xs tracking-wider text-suave uppercase">Para {uso}</p>
            <p className="mt-1 text-2xl font-light">
              {listas} <span className="text-base text-suave">de {necesarias.length} listos</span>
            </p>
          </div>
          {siguiente ? (
            <div className="flex flex-wrap items-center gap-4">
              <div className="sm:text-right">
                <p className="text-sm">
                  Siguiente: <span className="font-semibold">{siguiente.texto}</span>
                </p>
                <p className="text-xs text-suave">Mientras falte: {siguiente.efecto}</p>
              </div>
              <button type="button" onClick={() => onElegir(siguiente.id)} className="flex items-center gap-2 bg-marca px-4 py-2 text-sm text-sobre-marca hover:bg-marca-hover">
                Completar <i className="ph-light ph-arrow-right" />
              </button>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-sm font-medium text-marca">
              <i className="ph-fill ph-check-circle text-xl" /> Listo para {uso}
            </p>
          )}
        </div>
        <div className="flex gap-1 px-5 pb-5">
          {necesarias.map((s) => (
            <span key={s.id} title={s.texto} className={'h-1 flex-1 ' + (s.completo ? 'bg-marca' : 'bg-borde')} />
          ))}
        </div>
      </section>

      <Grupo titulo="Lo necesario">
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
            <button key={s.id} type="button" onClick={() => elegir(s.id)} className={'flex items-center gap-2 hover:text-marca ' + (activa === s.id ? 'text-marca' : 'text-suave')}>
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
      <p className="text-xs tracking-wider text-suave uppercase">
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
        'group flex items-start gap-3 border-t-2 border-r border-b border-l bg-superficie text-left transition-colors ' +
        (compacta ? 'p-3 ' : 'p-4 ') +
        (activa ? 'border-t-marca border-r-borde border-b-borde border-l-borde' : 'border-t-transparent border-r-borde border-b-borde border-l-borde hover:border-t-marca')
      }
    >
      <i className={'ph-light shrink-0 ' + s.icono + (compacta ? ' text-xl ' : ' text-2xl ') + (s.completo ? 'text-marca' : 'text-suave')} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={compacta ? 'text-sm' : 'font-medium'}>{s.texto}</span>
        <span className={'truncate text-xs ' + (s.completo || s.opcional ? 'text-suave' : 'text-marca')}>{s.completo || s.opcional ? s.detalle : 'Falta'}</span>
      </span>
      <i className={'shrink-0 ' + (s.completo ? 'ph-fill ph-check-circle text-lg text-marca' : 'ph-light ph-circle text-lg text-borde group-hover:text-suave')} />
    </button>
  )
}
