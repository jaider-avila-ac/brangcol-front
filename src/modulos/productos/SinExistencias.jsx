import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { productosApi } from './api'
import { aPeticion, valoresIniciales } from './valoresProducto'

// Para lo que se manda a hacer por pedido y nunca esta en bodega: deja de llevar existencias
export default function SinExistencias({ producto, impuestos, onListo }) {
  const consultas = useQueryClient()
  const cambiar = useMutation({
    mutationFn: () => productosApi.actualizar(producto.codigo, aPeticion({ ...valoresIniciales(producto, impuestos), manejaInventario: false }, impuestos)),
    onSuccess: (datos) => {
      consultas.setQueryData(['producto', producto.codigo], datos)
      consultas.invalidateQueries({ queryKey: ['productos'] })
      if (onListo) {
        onListo()
      }
    },
  })

  return (
    <section className="flex flex-col gap-2 border-t border-tinta/10 pt-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm">
          ¿Nunca está en bodega?
          <span className="block text-xs text-tinta/55">Si se manda a hacer por pedido, no lleva existencias y se vende sin revisar cuánto hay.</span>
        </p>
        <Boton variante="secundario" cargando={cambiar.isPending} onClick={() => cambiar.mutate()}>
          No lleva existencias
        </Boton>
      </div>
      {cambiar.isError && <Alerta>{cambiar.error.message}</Alerta>}
    </section>
  )
}
