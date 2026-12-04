import CampoDinero from '../../components/ui/CampoDinero'
import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import Alerta from '../../components/ui/Alerta'
import Boton from '../../components/ui/Boton'
import Cargando from '../../components/ui/Cargando'
import { fecha, pesos } from '../../config/formato'
import { productosApi } from './api'
import BuscadorProveedor from './BuscadorProveedor'

// A quien se le compra este producto, su codigo para ese proveedor y cuanto cobro la ultima vez
export default function ProveedoresProducto({ producto, editable }) {
  const consultas = useQueryClient()
  const clave = ['producto', producto.codigo, 'proveedores']
  const proveedores = useQuery({ queryKey: clave, queryFn: () => productosApi.proveedores(producto.codigo) })
  const [nuevo, setNuevo] = useState(null)
  const [codigo, setCodigo] = useState('')
  const [costo, setCosto] = useState('')
  const alTerminar = (datos) => {
    consultas.setQueryData(clave, datos)
    setNuevo(null)
    setCodigo('')
    setCosto('')
  }
  const guardar = useMutation({
    mutationFn: () => productosApi.guardarProveedor(producto.codigo, nuevo.codigo, { codigoProveedor: codigo, ultimoCosto: costo === '' ? null : Number(costo) }),
    onSuccess: alTerminar,
  })
  const quitar = useMutation({ mutationFn: (tercero) => productosApi.quitarProveedor(producto.codigo, tercero), onSuccess: (datos) => consultas.setQueryData(clave, datos) })

  if (proveedores.isPending) {
    return <Cargando />
  }
  if (proveedores.isError) {
    return <Alerta>{proveedores.error.message}</Alerta>
  }
  const lista = proveedores.data
  const clase = 'border border-azul/10 bg-blanco px-3 py-2 text-sm outline-none focus:border-morado'

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-negro/55">Se llena solo con cada compra. Así puede comparar cuánto le cobra cada proveedor por el mismo producto.</p>
      {(guardar.isError || quitar.isError) && <Alerta>{(guardar.error || quitar.error).message}</Alerta>}

      <div className="overflow-x-auto border border-azul/10 bg-blanco">
        <table className="w-full text-sm">
          <thead className="bg-azul/5 text-left text-negro/55">
            <tr>
              <th className="px-3 py-2 font-medium">Proveedor</th>
              <th className="hidden px-3 py-2 font-medium sm:table-cell">Su código</th>
              <th className="px-3 py-2 text-right font-medium">Último costo</th>
              <th className="hidden px-3 py-2 font-medium md:table-cell">Fecha</th>
              <th />
            </tr>
          </thead>
          <tbody className="divide-y divide-azul/10">
            {lista.length === 0 && (
              <tr>
                <td colSpan="5" className="px-3 py-6 text-center text-negro/55">
                  Todavía no se le ha comprado a ningún proveedor
                </td>
              </tr>
            )}
            {lista.map((p, indice) => (
              <tr key={p.tercero}>
                <td className="px-3 py-2">
                  <p>
                    {p.nombre}
                    {indice === 0 && lista.length > 1 && p.ultimoCosto !== null && <span className="ml-2 text-xs font-semibold text-morado">el más barato</span>}
                  </p>
                  <p className="text-xs text-negro/55">{p.documento}</p>
                </td>
                <td className="hidden px-3 py-2 sm:table-cell">{p.codigoProveedor || '—'}</td>
                <td className="px-3 py-2 text-right whitespace-nowrap">{p.ultimoCosto === null ? '—' : pesos(p.ultimoCosto)}</td>
                <td className="hidden px-3 py-2 whitespace-nowrap md:table-cell">{fecha(p.fechaUltimoCosto)}</td>
                <td className="px-3 py-2 text-right">
                  {editable && (
                    <button type="button" onClick={() => quitar.mutate(p.tercero)} className="text-negro/55 hover:text-morado" aria-label="Quitar" title="Quitar">
                      <i className="bi bi-trash" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editable && (
        <section className="flex flex-col gap-3 border border-azul/10 bg-blanco p-4">
          <p className="font-semibold">Agregar proveedor</p>
          {nuevo ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-4 md:items-end">
              <div className="md:col-span-2">
                <p className="text-sm font-medium">{nuevo.nombre}</p>
                <button type="button" onClick={() => setNuevo(null)} className="text-xs text-morado hover:underline">
                  Elegir otro
                </button>
              </div>
              <input value={codigo} onChange={(e) => setCodigo(e.target.value)} maxLength={40} placeholder="Su código (opcional)" className={clase} />
              <CampoDinero value={costo} onChange={(e) => setCosto(e.target.value)} placeholder={'Costo por ' + producto.unidadSimbolo + ' (opcional)'} className={clase} />
              <div className="md:col-span-4">
                <Boton icono="bi-check-lg" cargando={guardar.isPending} onClick={() => guardar.mutate()}>
                  Agregar
                </Boton>
              </div>
            </div>
          ) : (
            <BuscadorProveedor excluir={lista.map((p) => p.tercero)} onElegir={setNuevo} />
          )}
        </section>
      )}
    </div>
  )
}
