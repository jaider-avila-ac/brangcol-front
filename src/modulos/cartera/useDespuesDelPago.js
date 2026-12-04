import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'

// Lo que pasa al registrar un pago, anticipo o uso de saldo de un cliente: se actualiza todo lo que muestra
// lo que debe y, si se hizo un recibo, se abre para verlo o imprimirlo
export function useDespuesDelPago(codigoCliente) {
  const consultas = useQueryClient()
  const navegar = useNavigate()

  return function despuesDelPago(datos) {
    for (const clave of ['cartera', 'ventas', 'venta', 'cajas', 'tercero', 'terceros']) {
      consultas.invalidateQueries({ queryKey: [clave] })
    }
    if (datos && datos.codigo && datos.numero !== undefined && datos.medios) {
      navegar('/cartera/recibos/' + datos.codigo)
    } else if (datos && datos.resumen) {
      consultas.setQueryData(['cartera', 'cliente', codigoCliente], datos)
    }
  }
}
