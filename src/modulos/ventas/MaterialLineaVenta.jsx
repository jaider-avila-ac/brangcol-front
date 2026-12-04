import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Ventana from '../../components/ui/Ventana'
import { cantidad } from '../../config/formato'
import { tienePermiso, useSesion } from '../auth/useSesion'
import VentanaMaterial from '../inventario/VentanaMaterial'
import { ventasApi } from './api'

// Debajo de una linea de venta: el material que ya se desconto o, si falta, un recordatorio para anotarlo o ignorarlo
export default function MaterialLineaVenta({ venta, linea, material }) {
  const { data: sesion } = useSesion()
  const [ventana, setVentana] = useState(null)
  if (!material || material.estado === 'NO_APLICA') {
    return null
  }
  const puede = tienePermiso(sesion, 'inventario:desperdicio:gestionar')
  const enLinea = { codigo: venta, linea: linea.orden, descripcion: linea.descripcion }

  return (
    <div className="mt-1 text-xs">
      {material.estado === 'DESCONTADO' && (
        <p className="flex flex-wrap items-center gap-x-2 text-negro/55">
          <span>
            <i className="ph-light ph-check-circle text-morado" /> Material descontado: {material.materiales.map((m) => cantidad(m.cantidad) + ' ' + m.unidad + ' de ' + m.material).join(', ')}
          </span>
          {puede && (
            <button type="button" onClick={() => setVentana('anotar')} className="text-morado hover:underline">
              Anotar más
            </button>
          )}
        </p>
      )}
      {material.estado === 'SIN_MATERIAL' && <p className="text-negro/55">No usó material</p>}
      {material.estado === 'PENDIENTE' && (
        <p className="flex flex-wrap items-center gap-x-3 text-morado">
          <span>
            <i className="ph-light ph-warning-circle" /> Falta anotar el material
          </span>
          {puede && (
            <>
              <button type="button" onClick={() => setVentana('anotar')} className="font-medium hover:underline">
                Anotar
              </button>
              <button type="button" onClick={() => setVentana('ignorar')} className="text-negro/55 hover:underline">
                No usó
              </button>
            </>
          )}
        </p>
      )}
      {ventana === 'anotar' && <VentanaMaterial venta={enLinea} onListo={() => setVentana(null)} onCerrar={() => setVentana(null)} />}
      {ventana === 'ignorar' && <VentanaSinMaterial venta={venta} linea={linea} onCerrar={() => setVentana(null)} />}
    </div>
  )
}

// La linea no uso material; si el producto nunca gasta material, no se vuelve a preguntar
function VentanaSinMaterial({ venta, linea, onCerrar }) {
  const consultas = useQueryClient()
  const [siempre, setSiempre] = useState(false)
  const marcar = useMutation({
    mutationFn: () => ventasApi.sinMaterial(venta, linea.orden, siempre),
    onSuccess: () => {
      consultas.invalidateQueries({ queryKey: ['material-venta'] })
      consultas.invalidateQueries({ queryKey: ['material-pendiente'] })
      onCerrar()
    },
  })
  return (
    <Ventana titulo={linea.descripcion + ' no usó material'} ancho="max-w-md" onCerrar={onCerrar}>
      {marcar.error && <Alerta>{marcar.error.message}</Alerta>}
      {linea.item && (
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={siempre} onChange={(e) => setSiempre(e.target.checked)} className="accent-morado" />
          No volver a preguntar en este producto
        </label>
      )}
      <div className="flex gap-2">
        <Boton cargando={marcar.isPending} onClick={() => marcar.mutate()}>
          Listo
        </Boton>
        <Boton variante="secundario" onClick={onCerrar}>
          Cancelar
        </Boton>
      </div>
    </Ventana>
  )
}
