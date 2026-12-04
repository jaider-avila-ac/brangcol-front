import { Controller } from 'react-hook-form'
import CampoDinero from './CampoDinero'
import EnvolturaCampo from './EnvolturaCampo'
import { campoConError } from './estilosCampo'

// CampoDinero dentro de un formulario de react-hook-form, con la misma etiqueta y estilo de Campo
export default function CampoDineroFormulario({ id, etiqueta, name, control, error, className, ...props }) {
  return (
    <EnvolturaCampo id={id} etiqueta={etiqueta} error={error}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => <CampoDinero id={id} value={field.value} onChange={(e) => field.onChange(e.target.value)} className={className || campoConError(error)} {...props} />}
      />
    </EnvolturaCampo>
  )
}
