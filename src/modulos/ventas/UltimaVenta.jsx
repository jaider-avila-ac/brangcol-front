import { Link } from 'react-router'
import Boton from '../../components/ui/Boton'
import { pesos } from '../../config/formato'
import { abrirImpresion } from './imprimir'

// La venta que se acaba de cobrar, en una franja arriba: el mostrador ya quedo listo para la siguiente
export default function UltimaVenta({ venta, cambio, formato, onCerrar }) {
  return (
    <section className="flex flex-wrap items-center gap-x-6 gap-y-2 border border-l-4 border-tinta/10 border-l-turquesa bg-lienzo px-4 py-3">
      <p className="text-sm text-tinta/55">
        <i className="bi bi-check-circle text-acento" /> Venta <span className="font-medium text-titulo">{venta.numero}</span> registrada por{' '}
        <span className="font-semibold text-titulo">{pesos(venta.total)}</span>
      </p>
      {cambio > 0 && <p className="text-lg font-semibold text-acento">Cambio: {pesos(cambio)}</p>}
      <div className="ml-auto flex items-center gap-2">
        <Boton variante="secundario" icono="bi-printer" onClick={() => abrirImpresion('venta', venta.codigo, formato)}>
          Imprimir
        </Boton>
        <Link to={'/ventas/' + venta.codigo} className="px-2 text-sm text-acento hover:underline">
          Ver
        </Link>
        <button type="button" onClick={onCerrar} title="Cerrar" className="px-1 text-tinta/55 hover:text-acento">
          <i className="bi bi-x-lg" />
        </button>
      </div>
    </section>
  )
}
