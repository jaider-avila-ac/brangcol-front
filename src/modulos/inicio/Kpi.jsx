// Cifra principal del tablero con su icono; se levanta un poco al pasar el mouse
export default function Kpi({ icono, titulo, valor, detalle }) {
  return (
    <div className="group flex items-start gap-4 border border-tinta/10 bg-lienzo p-5 transition hover:-translate-y-0.5 hover:border-acento/40 hover:shadow-lg hover:shadow-negro/5">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center bg-tinta/5 text-xl text-acento transition group-hover:bg-morado group-hover:text-blanco">
        <i className={'bi ' + icono} />
      </span>
      <div className="min-w-0">
        <p className="text-sm text-tinta/55">{titulo}</p>
        <p className="mt-1 truncate text-2xl font-semibold text-titulo">{valor}</p>
        {detalle && <p className="mt-0.5 truncate text-xs text-tinta/55">{detalle}</p>}
      </div>
    </div>
  )
}
