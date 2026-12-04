import BuscadorProveedor from '../productos/BuscadorProveedor'

// A quien se le compra. Sin proveedor, la compra de contado queda a nombre de "Proveedores varios"
export default function ProveedorCompra({ proveedor, credito, onCambiar }) {
  if (proveedor) {
    return (
      <div className="flex items-center justify-between gap-3 border border-tinta/10 px-3 py-2">
        <div>
          <p className="text-sm font-medium">{proveedor.nombre}</p>
          {proveedor.documento && <p className="text-xs text-tinta/55">{proveedor.documento}</p>}
        </div>
        <button type="button" onClick={() => onCambiar(null)} className="text-xs text-acento hover:underline">
          Cambiar
        </button>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-1">
      <BuscadorProveedor excluir={[]} onElegir={onCambiar} />
      <p className={'text-xs ' + (credito ? 'font-semibold text-acento' : 'text-tinta/55')}>
        {credito ? 'Para comprar a crédito elija el proveedor.' : 'Si no lo elige, la compra queda a nombre de "Proveedores varios".'}
      </p>
    </div>
  )
}
