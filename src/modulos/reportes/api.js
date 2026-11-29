import { api } from '../../api/cliente'
import { descargar } from '../../api/descargas'

function rango(desde, hasta, pagina) {
  const parametros = new URLSearchParams()
  if (desde) {
    parametros.set('desde', desde)
  }
  if (hasta) {
    parametros.set('hasta', hasta)
  }
  if (pagina !== undefined) {
    parametros.set('pagina', pagina)
  }
  const texto = parametros.toString()
  return texto ? '?' + texto : ''
}

export const reportesApi = {
  tablero: () => api.get('/reportes/tablero'),
  disponibles: () => api.get('/reportes'),
  // Sin pagina trae todas las filas (impresion)
  generar: (nombre, desde, hasta, pagina) => api.get('/reportes/' + nombre + rango(desde, hasta, pagina)),
  excel: (nombre, desde, hasta) => descargar('/reportes/' + nombre + '/excel' + rango(desde, hasta), nombre + (desde ? '-' + desde : '') + '.xlsx'),
}
