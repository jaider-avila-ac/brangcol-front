import { useSearchParams } from 'react-router'
import Pestanas from '../../components/ui/Pestanas'
import Titulo from '../../components/ui/Titulo'
import CuentasPorPagar from './CuentasPorPagar'
import ListaCompras from './ListaCompras'
import PagosProveedores from './PagosProveedores'

const PESTANAS = [
  { id: 'compras', texto: 'Compras', icono: 'bi-cart3' },
  { id: 'por-pagar', texto: 'Cuentas por pagar', icono: 'bi-hourglass-split' },
  { id: 'pagos', texto: 'Pagos a proveedores', icono: 'bi-cash' },
]

export default function ComprasPagina() {
  const [parametros, setParametros] = useSearchParams()
  const pedida = parametros.get('ver')
  const activa = PESTANAS.some((p) => p.id === pedida) ? pedida : 'compras'

  return (
    <>
      <Titulo>Mercancía y gastos que le compra a sus proveedores, lo que les debe y lo que les ha pagado.</Titulo>
      <Pestanas pestanas={PESTANAS} activa={activa} onCambiar={(id) => setParametros({ ver: id }, { replace: true })} />
      {activa === 'compras' && <ListaCompras />}
      {activa === 'por-pagar' && <CuentasPorPagar />}
      {activa === 'pagos' && <PagosProveedores />}
    </>
  )
}
