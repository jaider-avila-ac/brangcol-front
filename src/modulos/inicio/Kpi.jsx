// Cifra principal del tablero con su icono; se levanta un poco al pasar el mouse
export default function Kpi({ icono, titulo, valor, detalle }) {
  return (
    <div className="group flex items-start gap-4 border border-azul/10 bg-blanco p-5 transition hover:-translate-y-0.5 hover:border-morado/40 hover:shadow-lg hover:shadow-azul/5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-azul/5 text-xl text-morado transition group-hover:bg-morado group-hover:text-blanco">
        <i className={'bi ' + icono} />
      </span>
      <div className="min-w-0">
        <p className="text-xs font-medium tracking-wide text-negro/55 uppercase">{titulo}</p>
        <p className="mt-1 truncate text-2xl font-semibold text-azul">{valor}</p>
        {detalle && <p className="mt-0.5 truncate text-xs text-negro/55">{detalle}</p>}
      </div>
    </div>
  )
}
