// Renglon "texto ...... valor" de un resumen; valor ya formateado. fuerte: el total, con una linea arriba
export default function Fila({ texto, valor, fuerte }) {
  return (
    <div className={'flex justify-between gap-3 py-0.5 text-sm ' + (fuerte ? 'mt-1 border-t border-tinta/10 pt-2 font-semibold' : '')}>
      <span className={fuerte ? 'text-titulo' : 'text-tinta/55'}>{texto}</span>
      <span className="font-medium text-titulo">{valor}</span>
    </div>
  )
}
