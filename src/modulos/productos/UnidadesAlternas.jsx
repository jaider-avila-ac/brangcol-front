import CampoDinero from '../../components/ui/CampoDinero'
import Ayuda from '../../components/ui/Ayuda'
import { Controller, useFieldArray, useWatch } from 'react-hook-form'
import { useUnidades } from './useCatalogosProducto'

export default function UnidadesAlternas({ control, register, unidadBase, editable }) {
  const { fields, append, remove } = useFieldArray({ control, name: 'unidades' })
  const unidades = useUnidades()
  const lista = unidades.data || []
  const base = lista.find((u) => u.codigo === unidadBase)
  const clase = 'border border-borde bg-superficie px-2 py-1.5 text-sm outline-none focus:border-marca'
  const valores = useWatch({ control, name: 'unidades' }) || []
  // Nombre de la presentacion elegida en la fila, para que las casillas digan "Se compra por rollo"
  const nombreDe = (indice) => {
    const elegida = lista.find((u) => valores[indice] && u.codigo === valores[indice].unidad)
    return elegida ? elegida.nombre.toLowerCase() : 'esta presentación'
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <div>
          <p className="flex items-center text-sm font-semibold">
            Otras presentaciones <Ayuda tema="presentaciones" />
          </p>
          <p className="text-xs text-suave">Qué trae cada una. Cuántas se compran se escribe al comprar.</p>
        </div>
        {editable && (
          <button
            type="button"
            onClick={() => append({ unidad: '', factor: '', precioVenta: '', paraCompra: true, paraVenta: true, contenidoVariable: false })}
            className="flex items-center gap-1 border border-borde px-2 py-1 text-sm hover:bg-superficie-alt"
          >
            <i className="bi bi-plus" /> Agregar
          </button>
        )}
      </div>
      {fields.map((campo, indice) => (
        <div key={campo.id} className="flex flex-wrap items-center gap-2 text-sm">
          <span>1</span>
          <select disabled={!editable} {...register('unidades.' + indice + '.unidad', { required: true })} className={clase}>
            <option value="">Unidad</option>
            {lista
              .filter((u) => u.codigo !== unidadBase)
              .map((u) => (
                <option key={u.codigo} value={u.codigo}>
                  {u.nombre}
                </option>
              ))}
          </select>
          <span>=</span>
          <input type="number" step="any" min="0" disabled={!editable} {...register('unidades.' + indice + '.factor', { required: true })} className={clase + ' w-24'} />
          <span>{base ? base.nombre.toLowerCase() : ''}</span>
          <Controller
            name={'unidades.' + indice + '.precioVenta'}
            control={control}
            render={({ field }) => (
              <CampoDinero value={field.value} onChange={(e) => field.onChange(e.target.value)} placeholder="Precio de venta (opcional)" disabled={!editable} className={clase + ' w-40'} />
            )}
          />
          <label className="flex items-center gap-1">
            <input type="checkbox" disabled={!editable} {...register('unidades.' + indice + '.paraCompra')} className="accent-marca" /> Se compra por {nombreDe(indice)}
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" disabled={!editable} {...register('unidades.' + indice + '.paraVenta')} className="accent-marca" /> Se vende por {nombreDe(indice)}
          </label>
          <label className="flex items-center gap-1">
            <input type="checkbox" disabled={!editable} {...register('unidades.' + indice + '.contenidoVariable')} className="accent-marca" /> Cada {nombreDe(indice)} trae distinto{' '}
            <Ayuda tema="cantidadVariable" />
          </label>
          {editable && (
            <button type="button" onClick={() => remove(indice)} className="px-2 text-suave hover:text-texto" aria-label="Quitar">
              <i className="bi bi-trash" />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
