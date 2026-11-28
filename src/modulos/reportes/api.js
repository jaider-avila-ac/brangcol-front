import { api } from '../../api/cliente'
import { descargar } from '../../api/descargas'

function rango(desde, hasta) {
  const parametros = new URLSearchParams()
  if (desde) {
    parametros.set('desde', desde)
  }
  if (hasta) {
    parametros.set('hasta', hasta)
  }
  const texto = parametros.toString()
  return texto ? '?' + texto : ''
}

export const reportesApi = {
  tablero: () => api.get('/reportes/tablero'),
  disponibles: () => api.get('/reportes'),
  generar: (nombre, desde, hasta) => api.get('/reportes/' + nombre + rango(desde, hasta)),
  excel: (nombre, desde, hasta) => descargar('/reportes/' + nombre + '/excel' + rango(desde, hasta), nombre + (desde ? '-' + desde : '') + '.xlsx'),
}
