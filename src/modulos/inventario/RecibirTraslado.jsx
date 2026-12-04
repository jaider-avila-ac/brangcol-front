import { useState } from 'react'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import { cantidad } from '../../config/formato'
import { CAMPO_COMPACTO } from '../../components/ui/estilosCampo'

// Confirma lo que llego; por defecto todo lo enviado
export default function RecibirTraslado({ lineas, cargando, error, onRecibir }) {
  const [recibidas, setRecibidas] = useState(() => {
    const iniciales = {}
    for (const l of lineas) {
      iniciales[l.item] = String(Number(l.cantidad))
    }
    return iniciales
  })

  function enviar() {
    const resultado = []
    for (const l of lineas) {
      resultado.push({ item: l.item, cantidad: Number(recibidas[l.item] || 0) })
    }
    onRecibir(resultado)
  }

  return (
    <section className="flex flex-col gap-3 caja">
      <p className="font-semibold">¿Llegó todo?</p>
      <p className="text-sm text-tinta/55">Si llegó menos de lo enviado, corrija la cantidad antes de confirmar.</p>
      {error && <Alerta>{error.message}</Alerta>}
      <table className="w-full text-sm">
        <thead>
          <tr>
            <th>Producto</th>
            <th className="text-right">Enviado</th>
            <th>Llegó</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-tinta/10">
          {lineas.map((l) => (
            <tr key={l.item}>
              <td>{l.nombre}</td>
              <td className="text-right whitespace-nowrap">
                {cantidad(l.cantidad)} {l.unidad}
              </td>
              <td>
                <input
                  type="number"
                  min="0"
                  step="any"
                  value={recibidas[l.item]}
                  onChange={(e) => setRecibidas({ ...recibidas, [l.item]: e.target.value })}
                  className={'w-28 ' + CAMPO_COMPACTO}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <Boton icono="bi-check-lg" cargando={cargando} onClick={enviar}>
          Confirmar llegada
        </Boton>
      </div>
    </section>
  )
}
