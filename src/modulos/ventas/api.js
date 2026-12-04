import { api } from '../../api/cliente'

export const ventasApi = {
  listar: (filtro) => {
    const parametros = new URLSearchParams({
      texto: filtro.texto || '',
      clase: filtro.clase || '',
      cliente: filtro.cliente || '',
      soloPendientes: Boolean(filtro.soloPendientes),
      fecha: filtro.fecha || '',
      pagina: filtro.pagina || 0,
      tamano: filtro.tamano || 20,
    })
    return api.get('/ventas?' + parametros.toString())
  },
  obtener: (codigo) => api.get('/ventas/' + codigo),
  delDia: (fecha, clase) => api.get('/ventas/del-dia?' + new URLSearchParams({ fecha, clase }).toString()),
  registrar: (datos) => api.post('/ventas', datos),
  anular: (codigo, motivo) => api.post('/ventas/' + codigo + '/anular', { motivo }),
  vendedores: () => api.get('/ventas/vendedores'),
  reglasPrecio: () => api.get('/ventas/reglas-precio'),
  material: (codigo) => api.get('/ventas/' + codigo + '/material'),
  materialPendiente: () => api.get('/ventas/material-pendiente'),
  sinMaterial: (codigo, orden, siempre) => api.post('/ventas/' + codigo + '/lineas/' + orden + '/sin-material', { siempre }),
}

export const cuentasApi = {
  listar: (estado, texto) => api.get('/ventas/cuentas?' + new URLSearchParams({ estado: estado || '', texto: texto || '' }).toString()),
  obtener: (codigo) => api.get('/ventas/cuentas/' + codigo),
  abrir: (cliente, observaciones) => api.post('/ventas/cuentas', { cliente, observaciones }),
  agregarTrabajos: (codigo, lineas) => api.post('/ventas/cuentas/' + codigo + '/trabajos', { lineas }),
  quitarTrabajo: (codigo, orden) => api.delete('/ventas/cuentas/' + codigo + '/trabajos/' + orden),
  abonar: (codigo, datos) => api.post('/ventas/cuentas/' + codigo + '/abonos', datos),
  facturar: (codigo, vencimiento) => api.post('/ventas/cuentas/' + codigo + '/facturar', { vencimiento }),
  anular: (codigo, motivo) => api.post('/ventas/cuentas/' + codigo + '/anular', { motivo }),
}

export const cotizacionesApi = {
  listar: (filtro) => {
    const parametros = new URLSearchParams({
      texto: filtro.texto || '',
      estado: filtro.estado || '',
      pagina: filtro.pagina || 0,
      tamano: 20,
    })
    return api.get('/cotizaciones?' + parametros.toString())
  },
  obtener: (codigo) => api.get('/cotizaciones/' + codigo),
  registrar: (datos) => api.post('/cotizaciones', datos),
  corregir: (codigo, datos) => api.put('/cotizaciones/' + codigo, datos),
  anular: (codigo, motivo) => api.post('/cotizaciones/' + codigo + '/anular', { motivo }),
}
