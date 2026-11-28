import { useSearchParams } from 'react-router'
import Pestanas from '../../components/ui/Pestanas'
import Titulo from '../../components/ui/Titulo'
import CarteraEdades from './CarteraEdades'
import ListaRecibos from './ListaRecibos'

const PESTANAS = [
  { id: 'por-cobrar', texto: 'Por cobrar', icono: 'bi-hourglass-split' },
  { id: 'recibos', texto: 'Recibos', icono: 'bi-receipt-cutoff' },
]

export default function CarteraPagina() {
  const [parametros, setParametros] = useSearchParams()
  const activa = parametros.get('ver') === 'recibos' ? 'recibos' : 'por-cobrar'

  return (
    <>
      <Titulo descripcion="Lo que deben los clientes, por antigüedad, y los pagos que han hecho" />
      <Pestanas pestanas={PESTANAS} activa={activa} onCambiar={(id) => setParametros(id === 'por-cobrar' ? {} : { ver: id })} />
      {activa === 'por-cobrar' ? <CarteraEdades /> : <ListaRecibos />}
    </>
  )
}
