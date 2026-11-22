import { api } from '../../api/cliente'

export const tesoreriaApi = {
  cajas: () => api.get('/tesoreria/cajas'),
  crearCaja: (datos) => api.post('/tesoreria/cajas', datos),
  actualizarCaja: (codigo, datos) => api.put('/tesoreria/cajas/' + codigo, datos),
  medios: () => api.get('/tesoreria/medios-pago'),
  crearMedio: (datos) => api.post('/tesoreria/medios-pago', datos),
  actualizarMedio: (codigo, datos) => api.put('/tesoreria/medios-pago/' + codigo, datos),
  mediosDian: () => api.get('/parametros/medios-pago'),
  bancos: () => api.get('/parametros/bancos'),
  conceptos: () => api.get('/tesoreria/conceptos'),
  crearConcepto: (datos) => api.post('/tesoreria/conceptos', datos),
  actualizarConcepto: (codigo, datos) => api.put('/tesoreria/conceptos/' + codigo, datos),
  cuentasContables: (texto) => api.get('/contabilidad/cuentas?texto=' + encodeURIComponent(texto || '')),
  cajasDeVenta: () => api.get('/tesoreria/turnos/cajas'),
  abrirTurno: (caja, base) => api.post('/tesoreria/turnos', { caja, base }),
  cerrarTurno: (codigo, billetes, observacion) => api.post('/tesoreria/turnos/' + codigo + '/cerrar', { billetes, observacion }),
  turnos: (pagina) => api.get('/tesoreria/turnos?pagina=' + pagina),
  turno: (codigo) => api.get('/tesoreria/turnos/' + codigo),
}
