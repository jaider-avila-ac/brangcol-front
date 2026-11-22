import { api } from '../../api/cliente'

export const ventasApi = {
  listar: (filtro) => {
    const parametros = new URLSearchParams({
      texto: filtro.texto || '',
      clase: filtro.clase || '',
      cliente: filtro.cliente || '',
      soloPendientes: Boolean(filtro.soloPendientes),
      pagina: filtro.pagina || 0,
      tamano: filtro.tamano || 20,
    })
    return api.get('/ventas?' + parametros.toString())
  },
  obtener: (codigo) => api.get('/ventas/' + codigo),
  registrar: (datos) => api.post('/ventas', datos),
  anular: (codigo, motivo) => api.post('/ventas/' + codigo + '/anular', { motivo }),
  vendedores: () => api.get('/ventas/vendedores'),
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
