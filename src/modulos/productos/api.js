import { api } from '../../api/cliente'

export const productosApi = {
  buscar: (filtro) => {
    const parametros = new URLSearchParams({
      texto: filtro.texto || '',
      tipo: filtro.tipo || '',
      categoria: filtro.categoria || '',
      bodega: filtro.bodega || '',
      soloComponentes: Boolean(filtro.soloComponentes),
      soloBajoMinimo: Boolean(filtro.soloBajoMinimo),
      incluirInactivos: Boolean(filtro.incluirInactivos),
      pagina: filtro.pagina || 0,
      tamano: filtro.tamano || 20,
    })
    return api.get('/productos?' + parametros.toString())
  },
  obtener: (codigo) => api.get('/productos/' + codigo),
  crear: (datos) => api.post('/productos', datos),
  actualizar: (codigo, datos) => api.put('/productos/' + codigo, datos),
  cambiarEstado: (codigo, activo) => api.put('/productos/' + codigo + '/estado', { activo }),
  proveedores: (codigo) => api.get('/productos/' + codigo + '/proveedores'),
  guardarProveedor: (codigo, tercero, datos) => api.put('/productos/' + codigo + '/proveedores/' + tercero, datos),
  quitarProveedor: (codigo, tercero) => api.delete('/productos/' + codigo + '/proveedores/' + tercero),
  receta: (codigo) => api.get('/productos/' + codigo + '/receta'),
  guardarReceta: (codigo, componentes) => api.put('/productos/' + codigo + '/receta', { componentes }),
  medida: (codigo) => api.get('/productos/' + codigo + '/medida'),
  guardarMedida: (codigo, datos) => api.put('/productos/' + codigo + '/medida', datos),
  calcularMedida: (datos) => api.post('/productos/medida/calcular', datos),
  multiplicadores: () => api.get('/productos/medida/multiplicadores'),
  guardarMultiplicadores: (multiplicadores) => api.put('/productos/medida/multiplicadores', { multiplicadores }),
  acabados: () => api.get('/productos/acabados'),
  crearAcabado: (datos) => api.post('/productos/acabados', datos),
  actualizarAcabado: (codigo, datos) => api.put('/productos/acabados/' + codigo, datos),
  categorias: () => api.get('/productos/categorias'),
  crearCategoria: (datos) => api.post('/productos/categorias', datos),
  actualizarCategoria: (codigo, datos) => api.put('/productos/categorias/' + codigo, datos),
  marcas: () => api.get('/productos/marcas'),
  crearMarca: (datos) => api.post('/productos/marcas', datos),
  actualizarMarca: (codigo, datos) => api.put('/productos/marcas/' + codigo, datos),
  unidades: () => api.get('/parametros/unidades'),
  impuestos: () => api.get('/impuestos'),
}

