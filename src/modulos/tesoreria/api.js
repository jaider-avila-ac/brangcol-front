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
  movimientos: (filtro) => {
    const parametros = new URLSearchParams({ tipo: filtro.tipo || '', texto: filtro.texto || '', desde: filtro.desde || '', hasta: filtro.hasta || '', pagina: filtro.pagina || 0 })
    return api.get('/tesoreria/movimientos?' + parametros.toString())
  },
  registrarIngreso: (datos) => api.post('/tesoreria/ingresos', datos),
  registrarGasto: (datos) => api.post('/tesoreria/gastos', datos),
  registrarTraslado: (datos) => api.post('/tesoreria/traslados', datos),
  anularMovimiento: (tipo, codigo, motivo) => api.post('/tesoreria/movimientos/' + tipo + '/' + codigo + '/anular', { motivo }),
  flujo: (desde, hasta) => api.get('/tesoreria/flujo?desde=' + desde + '&hasta=' + hasta),
}
