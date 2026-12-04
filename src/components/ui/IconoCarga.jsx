import Asterisco from '../marca/Asterisco'
import { useTardanza } from './useTardanza'

// Icono de un boton o campo; si lo que hace tarda, se cambia por el asterisco girando
export default function IconoCarga({ cargando, icono, color = 'fill-acento' }) {
  const lento = useTardanza(cargando)
  if (lento) {
    return <Asterisco className={'h-4 w-4 ' + color} />
  }
  return icono ? <i className={'bi ' + icono} /> : null
}
