// Barras horizontales de una serie con su valor escrito al lado (para rankings y categorias).
// filas: [{ clave, etiqueta, valor, detalle }]
export default function BarrasHorizontales({ filas, formato, vacio }) {
  if (filas.length === 0) {
    return <p className="py-6 text-center text-sm text-tinta/55">{vacio}</p>
  }
  let maximo = 0
  for (const f of filas) {
    maximo = Math.max(maximo, Number(f.valor))
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {filas.map((f) => (
        <li key={f.clave} className="group flex flex-col gap-1" title={f.etiqueta + ': ' + formato(f.valor)}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate">{f.etiqueta}</span>
            <span className="shrink-0 font-medium text-titulo">{formato(f.valor)}</span>
          </div>
          <div className="h-2 bg-tinta/5">
            <div className="h-2 bg-marca transition-colors group-hover:bg-morado" style={{ width: Math.max((Number(f.valor) / (maximo || 1)) * 100, 1) + '%' }} />
          </div>
          {f.detalle && <span className="text-xs text-tinta/55">{f.detalle}</span>}
        </li>
      ))}
    </ul>
  )
}
