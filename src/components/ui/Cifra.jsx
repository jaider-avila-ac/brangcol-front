// Una cifra con su nombre arriba; valor ya formateado. marco: en recuadro propio. fuerte: la cifra que mas importa
export default function Cifra({ etiqueta, valor, ayuda, fuerte, marco }) {
  return (
    <div className={marco ? 'border border-azul/10 bg-blanco px-4 py-3 hover:border-azul/20' : ''}>
      <p className="text-xs text-negro/55">{etiqueta}</p>
      <p className={'text-lg font-semibold ' + (fuerte ? 'text-morado' : 'text-azul')}>{valor}</p>
      {ayuda && <p className="text-xs text-negro/55">{ayuda}</p>}
    </div>
  )
}
