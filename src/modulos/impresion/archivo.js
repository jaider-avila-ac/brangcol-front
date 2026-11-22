import { RUTA_API } from '../../api/cliente'

export function rutaArchivo(codigo) {
  return RUTA_API + '/archivos/' + codigo
}
