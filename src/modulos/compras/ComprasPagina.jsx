import { useSearchParams } from 'react-router'
import Pestanas from '../../components/ui/Pestanas'
import Titulo from '../../components/ui/Titulo'
import CuentasPorPagar from './CuentasPorPagar'
import ListaOrdenes from './ListaOrdenes'
import ListaCompras from './ListaCompras'
import PagosProveedores from './PagosProveedores'

const PESTANAS = [
  { id: 'compras', texto: 'Compras', icono: 'bi-cart3' },
  { id: 'ordenes', texto: 'Órdenes de compra', icono: 'bi-clipboard-check' },
  { id: 'por-pagar', texto: 'Cuentas por pagar', icono: 'bi-hourglass-split' },
  { id: 'pagos', texto: 'Pagos a proveedores', icono: 'bi-cash' },
]

export default function ComprasPagina() {
  const [parametros, setParametros] = useSearchParams()
  const pedida = parametros.get('ver')
  const activa = PESTANAS.some((p) => p.id === pedida) ? pedida : 'compras'

  return (
    <>
      <Titulo>Lo que le pide y le compra a sus proveedores, la mercancía que falta por llegar, lo que les debe y lo que les ha pagado.</Titulo>
      <Pestanas pestanas={PESTANAS} activa={activa} onCambiar={(id) => setParametros({ ver: id }, { replace: true })} />
      {activa === 'compras' && <ListaCompras />}
      {activa === 'ordenes' && <ListaOrdenes />}
      {activa === 'por-pagar' && <CuentasPorPagar />}
      {activa === 'pagos' && <PagosProveedores />}
    </>
  )
}
