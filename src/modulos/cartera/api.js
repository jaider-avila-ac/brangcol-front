import { api } from '../../api/cliente'

export const carteraApi = {
  edades: (texto) => api.get('/cartera/edades?texto=' + encodeURIComponent(texto || '')),
  estadoCuenta: (cliente) => api.get('/cartera/clientes/' + cliente),
  usarSaldo: (cliente, factura, valor) => api.post('/cartera/clientes/' + cliente + '/saldo-favor/usar', { factura, valor }),
  devolverSaldo: (cliente, datos) => api.post('/cartera/clientes/' + cliente + '/saldo-favor/devolver', datos),
  recibos: (filtro) => {
    const parametros = new URLSearchParams({ cliente: filtro.cliente || '', texto: filtro.texto || '', pagina: filtro.pagina || 0 })
    return api.get('/cartera/recibos?' + parametros.toString())
  },
  recibo: (codigo) => api.get('/cartera/recibos/' + codigo),
  registrarRecibo: (datos) => api.post('/cartera/recibos', datos),
  anularRecibo: (codigo, motivo) => api.post('/cartera/recibos/' + codigo + '/anular', { motivo }),
  registrarNota: (venta, datos) => api.post('/ventas/' + venta + '/notas', datos),
}
