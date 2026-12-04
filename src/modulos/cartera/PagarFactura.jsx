import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import Boton from '../../components/ui/Boton'
import { carteraApi } from './api'
import { useDespuesDelPago } from './useDespuesDelPago'
import VentanaPago from './VentanaPago'

// Boton que abre el pago donde se este: de una sola factura (total o parcial) o, sin factura, el pago general
// que se reparte de la mas antigua a la mas nueva
export default function PagarFactura({ cliente, factura, texto = 'Pagar', variante = 'secundario', icono }) {
  const [abierto, setAbierto] = useState(false)
  const estado = useQuery({ queryKey: ['cartera', 'cliente', cliente], queryFn: () => carteraApi.estadoCuenta(cliente), enabled: abierto })
  const despuesDelPago = useDespuesDelPago(cliente)

  return (
    <>
      <Boton variante={variante} icono={icono} onClick={() => setAbierto(true)}>
        {texto}
      </Boton>
      {abierto && estado.data && (
        <VentanaPago
          cliente={estado.data.cliente}
          facturas={estado.data.facturas}
          preferida={factura || null}
          onListo={(datos) => {
            setAbierto(false)
            despuesDelPago(datos)
          }}
          onCerrar={() => setAbierto(false)}
        />
      )}
    </>
  )
}
