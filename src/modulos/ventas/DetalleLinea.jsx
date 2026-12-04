import { useState } from 'react'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'

// Texto opcional debajo del nombre de una linea: sale tal cual en la factura, la cotizacion o la venta
export default function DetalleLinea({ valor, onCambiar }) {
  const [abierto, setAbierto] = useState(Boolean(valor))
  if (!abierto) {
    return (
      <button type="button" onClick={() => setAbierto(true)} className="self-start text-xs text-acento hover:underline">
        <i className="bi bi-plus-lg" /> Agregar detalle
      </button>
    )
  }
  return (
    <textarea
      value={valor || ''}
      onChange={(e) => onCambiar(e.target.value)}
      maxLength={1500}
      rows={2}
      autoFocus={!valor}
      placeholder="Ej. Impresión a full color, con ojaletes cada 50 cm"
      className={CAMPO_COMPACTO + ' w-full min-w-48 text-xs'}
    />
  )
}
