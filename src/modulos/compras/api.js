import { api } from '../../api/cliente'

export const comprasApi = {
  listar: (filtro) => {
    const parametros = new URLSearchParams({
      texto: filtro.texto || '',
      proveedor: filtro.proveedor || '',
      soloPendientes: Boolean(filtro.soloPendientes),
      porRecibir: Boolean(filtro.porRecibir),
      pagina: filtro.pagina || 0,
      tamano: filtro.tamano || 20,
    })
    return api.get('/compras?' + parametros.toString())
  },
  obtener: (codigo) => api.get('/compras/' + codigo),
  registrar: (datos) => api.post('/compras', datos),
  anular: (codigo, motivo) => api.post('/compras/' + codigo + '/anular', { motivo }),
  devolver: (codigo, motivo, lineas) => api.post('/compras/' + codigo + '/devoluciones', { motivo, lineas }),
  usarSaldoFavor: (codigo, valor) => api.post('/compras/' + codigo + '/saldo-favor', { valor }),
  costo: (item, proveedor) => api.get('/compras/costo?item=' + item + '&proveedor=' + (proveedor || '')),
  pagos: (pagina) => api.get('/compras/pagos?pagina=' + (pagina || 0)),
  pagar: (datos) => api.post('/compras/pagos', datos),
  anularPago: (codigo, motivo) => api.post('/compras/pagos/' + codigo + '/anular', { motivo }),
  deudas: () => api.get('/compras/cuentas-por-pagar'),
  cuentaProveedor: (codigo) => api.get('/compras/cuentas-por-pagar/' + codigo),
  deProducto: (codigo) => api.get('/productos/' + codigo + '/compras'),
  recibir: (codigo, datos) => api.post('/compras/' + codigo + '/recepciones', datos),
  anularRecepcion: (codigo, motivo) => api.post('/compras/recepciones/' + codigo + '/anular', { motivo }),
  ordenes: (filtro) =>
    api.get('/compras/ordenes?texto=' + encodeURIComponent(filtro.texto || '') + '&soloPendientes=' + Boolean(filtro.soloPendientes) + '&pagina=' + (filtro.pagina || 0)),
  orden: (codigo) => api.get('/compras/ordenes/' + codigo),
  registrarOrden: (datos) => api.post('/compras/ordenes', datos),
  corregirOrden: (codigo, datos) => api.put('/compras/ordenes/' + codigo, datos),
  reposicion: () => api.get('/compras/reposicion'),
  anularOrden: (codigo, motivo) => api.post('/compras/ordenes/' + codigo + '/anular', { motivo }),
}
