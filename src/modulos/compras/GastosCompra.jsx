import CampoDinero from '../../components/ui/CampoDinero'
import { useQuery } from '@tanstack/react-query'
import Boton from '../../components/ui/Boton'
import { tesoreriaApi } from '../tesoreria/api'

const CLASE = 'w-full border border-azul/10 bg-blanco px-2 py-1.5 text-sm outline-none focus:border-morado'

let siguienteClave = 1

// Gastos sin mercancia (arriendo, servicios, transporte): cada concepto va a su cuenta contable
export default function GastosCompra({ gastos, impuestos, onCambiar }) {
  const conceptos = useQuery({ queryKey: ['conceptos'], queryFn: tesoreriaApi.conceptos })
  const opciones = (conceptos.data || []).filter((c) => c.tipo === 'EGRESO' && !c.esAgrupador && !c.sistema && c.activo)

  function cambiar(indice, campo, valor) {
    const copia = [...gastos]
    copia[indice] = { ...copia[indice], [campo]: valor }
    onCambiar(copia)
  }

  function agregar() {
    onCambiar([...gastos, { clave: siguienteClave++, concepto: '', descripcion: '', valor: '', impuesto: '' }])
  }

  return (
    <div className="flex flex-col gap-3">
      {gastos.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-negro/55">
              <tr>
                <th className="py-2 pr-3 font-medium">Concepto</th>
                <th className="py-2 pr-3 font-medium">Detalle</th>
                <th className="py-2 pr-3 font-medium">Valor sin IVA</th>
                <th className="py-2 pr-3 font-medium">IVA</th>
                <th />
              </tr>
            </thead>
            <tbody className="divide-y divide-azul/10">
              {gastos.map((g, indice) => (
                <tr key={g.clave}>
                  <td className="py-2 pr-3">
                    <select value={g.concepto} onChange={(e) => cambiar(indice, 'concepto', e.target.value)} className={CLASE}>
                      <option value="">Elija el gasto</option>
                      {opciones.map((c) => (
                        <option key={c.codigo} value={c.codigo}>
                          {c.padreNombre ? c.padreNombre + ' / ' + c.nombre : c.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 pr-3">
                    <input value={g.descripcion} onChange={(e) => cambiar(indice, 'descripcion', e.target.value)} maxLength={500} placeholder="Ej. Arriendo de noviembre" className={CLASE} />
                  </td>
                  <td className="py-2 pr-3">
                    <CampoDinero value={g.valor} onChange={(e) => cambiar(indice, 'valor', e.target.value)} className={CLASE + ' w-32'} />
                  </td>
                  <td className="py-2 pr-3">
                    <select value={g.impuesto} onChange={(e) => cambiar(indice, 'impuesto', e.target.value)} className={CLASE}>
                      <option value="">Sin IVA</option>
                      {impuestos.map((i) => (
                        <option key={i.codigo} value={i.codigo}>
                          {i.nombre}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-2 text-right">
                    <button type="button" onClick={() => onCambiar(gastos.filter((_, i) => i !== indice))} className="text-negro/55 hover:text-morado" aria-label="Quitar">
                      <i className="bi bi-trash" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <div>
        <Boton variante="secundario" icono="bi-plus-lg" onClick={agregar}>
          Agregar gasto
        </Boton>
      </div>
    </div>
  )
}
