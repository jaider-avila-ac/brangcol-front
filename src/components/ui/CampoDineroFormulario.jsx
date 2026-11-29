import { Controller } from 'react-hook-form'
import CampoDinero from './CampoDinero'

// CampoDinero dentro de un formulario de react-hook-form, con la misma etiqueta y estilo de Campo
export default function CampoDineroFormulario({ id, etiqueta, name, control, error, className, ...props }) {
  const clase = className || 'border bg-superficie px-3 py-2 text-sm outline-none focus:border-marca ' + (error ? 'border-marca' : 'border-borde')
  return (
    <div className="flex flex-col gap-1">
      {etiqueta && (
        <label htmlFor={id} className="text-sm font-medium text-texto">
          {etiqueta}
        </label>
      )}
      <Controller name={name} control={control} render={({ field }) => <CampoDinero id={id} value={field.value} onChange={(e) => field.onChange(e.target.value)} className={clase} {...props} />} />
      {error && <span className="text-xs text-marca">{error}</span>}
    </div>
  )
}
