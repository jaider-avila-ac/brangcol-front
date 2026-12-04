import EnvolturaCampo from './EnvolturaCampo'
import { campoConError } from './estilosCampo'

export default function Campo({ etiqueta, error, registro, id, ...props }) {
  return (
    <EnvolturaCampo id={id} etiqueta={etiqueta} error={error}>
      <input id={id} className={campoConError(error)} {...registro} {...props} />
    </EnvolturaCampo>
  )
}
