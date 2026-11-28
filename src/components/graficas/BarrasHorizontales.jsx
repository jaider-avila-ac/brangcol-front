// Barras horizontales de una serie con su valor escrito al lado (para rankings y categorias).
// filas: [{ clave, etiqueta, valor, detalle }]
export default function BarrasHorizontales({ filas, formato, vacio }) {
  if (filas.length === 0) {
    return <p className="py-6 text-center text-sm text-suave">{vacio}</p>
  }
  let maximo = 0
  for (const f of filas) {
    maximo = Math.max(maximo, Number(f.valor))
  }
  return (
    <ul className="flex flex-col gap-2.5">
      {filas.map((f) => (
        <li key={f.clave} className="flex flex-col gap-1" title={f.etiqueta + ': ' + formato(f.valor)}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="truncate">{f.etiqueta}</span>
            <span className="shrink-0 font-medium">{formato(f.valor)}</span>
          </div>
          <div className="h-2 bg-superficie-alt">
            <div className="h-2" style={{ width: Math.max((Number(f.valor) / (maximo || 1)) * 100, 1) + '%', background: 'var(--grafica-1)' }} />
          </div>
          {f.detalle && <span className="text-xs text-suave">{f.detalle}</span>}
        </li>
      ))}
    </ul>
  )
}
