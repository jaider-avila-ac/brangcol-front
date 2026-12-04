// Una cifra con su nombre arriba; valor ya formateado. marco: en recuadro propio. fuerte: la cifra que mas importa
export default function Cifra({ etiqueta, valor, ayuda, fuerte, marco }) {
  return (
    <div className={marco ? 'border border-tinta/10 bg-lienzo px-4 py-3 hover:border-tinta/20' : ''}>
      <p className="text-xs text-tinta/55">{etiqueta}</p>
      <p className={'text-lg font-semibold ' + (fuerte ? 'text-acento' : 'text-titulo')}>{valor}</p>
      {ayuda && <p className="text-xs text-tinta/55">{ayuda}</p>}
    </div>
  )
}
