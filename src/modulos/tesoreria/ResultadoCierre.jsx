import { pesos } from '../../config/formato'

// Lo que se contó frente a lo que debía haber: cuadra, sobra o falta
export default function ResultadoCierre({ turno }) {
  const diferencia = Number(turno.diferencia || 0)
  let mensaje = 'La caja cuadra'
  if (diferencia > 0) {
    mensaje = 'Sobran ' + pesos(diferencia)
  }
  if (diferencia < 0) {
    mensaje = 'Faltan ' + pesos(-diferencia)
  }
  return (
    <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
      <p className="text-lg font-semibold">
        <i className={'bi mr-2 ' + (diferencia === 0 ? 'bi-check-circle' : 'bi-exclamation-circle')} />
        {mensaje}
      </p>
      <div className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-3">
        <Cifra etiqueta="Debía haber" valor={pesos(turno.efectivoEsperado)} />
        <Cifra etiqueta="Se contó" valor={pesos(turno.efectivoContado)} />
        <Cifra etiqueta="Diferencia" valor={pesos(diferencia)} />
      </div>
    </section>
  )
}

function Cifra({ etiqueta, valor }) {
  return (
    <div>
      <p className="text-xs text-negro/55">{etiqueta}</p>
      <p className="font-semibold">{valor}</p>
    </div>
  )
}
