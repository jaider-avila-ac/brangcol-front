import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { productosApi } from './api'

// Desactivar o eliminar el producto. Eliminar solo se puede si nunca se uso; si ya se uso, se ofrece desactivarlo.
export default function AccionesProducto({ producto }) {
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const [confirmando, setConfirmando] = useState(false)
  const estado = useMutation({
    mutationFn: () => productosApi.cambiarEstado(producto.codigo, !producto.activo),
    onSuccess: (datos) => {
      consultas.setQueryData(['producto', producto.codigo], datos)
      consultas.invalidateQueries({ queryKey: ['productos'] })
      setConfirmando(false)
    },
  })
  const eliminar = useMutation({
    mutationFn: () => productosApi.eliminar(producto.codigo),
    onSuccess: () => {
      consultas.removeQueries({ queryKey: ['producto', producto.codigo] })
      consultas.invalidateQueries({ queryKey: ['productos'] })
      navegar('/productos', { replace: true })
    },
  })
  const yaUsado = eliminar.isError && eliminar.error.estado === 409
  const boton = 'flex items-center gap-1 text-sm text-negro/55 hover:text-morado disabled:opacity-50'

  return (
    <div className="flex flex-wrap items-center gap-4">
      <button type="button" onClick={() => estado.mutate()} disabled={estado.isPending} className={boton}>
        <i className={'ph-light ' + (producto.activo ? 'ph-eye-slash' : 'ph-eye')} /> {producto.activo ? 'Desactivar' : 'Activar'}
      </button>
      <button type="button" onClick={() => setConfirmando(true)} className={boton}>
        <i className="ph-light ph-trash" /> Eliminar
      </button>
      {estado.isError && <span className="text-xs text-morado">{estado.error.message}</span>}

      {confirmando && (
        <Ventana titulo={'Eliminar ' + producto.nombre} ancho="max-w-md" onCerrar={() => setConfirmando(false)}>
          {yaUsado ? (
            <>
              <Alerta>{eliminar.error.message}</Alerta>
              {producto.activo ? (
                <div className="flex gap-2">
                  <Boton cargando={estado.isPending} onClick={() => estado.mutate()}>
                    Desactivar
                  </Boton>
                  <Boton variante="secundario" onClick={() => setConfirmando(false)}>
                    Cancelar
                  </Boton>
                </div>
              ) : (
                <p className="text-sm text-negro/55">Ya está desactivado: no aparece al vender ni al comprar.</p>
              )}
            </>
          ) : (
            <>
              <p className="text-sm">Solo se puede eliminar si nunca se usó en ventas, compras o inventario. No se puede deshacer.</p>
              {eliminar.isError && <Alerta>{eliminar.error.message}</Alerta>}
              <div className="flex gap-2">
                <Boton cargando={eliminar.isPending} onClick={() => eliminar.mutate()}>
                  Eliminar
                </Boton>
                <Boton variante="secundario" onClick={() => setConfirmando(false)}>
                  Cancelar
                </Boton>
              </div>
            </>
          )}
        </Ventana>
      )}
    </div>
  )
}
