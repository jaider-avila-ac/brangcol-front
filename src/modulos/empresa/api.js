import { api } from '../../api/cliente'
import { formularioImagen } from '../../api/imagenes'

export const empresaApi = {
  obtener: () => api.get('/empresa'),
  actualizar: (datos) => api.put('/empresa', datos),
  configuracion: () => api.get('/empresa/configuracion'),
  actualizarConfiguracion: (datos) => api.put('/empresa/configuracion', datos),
  sedes: () => api.get('/empresa/sedes'),
  crearSede: (datos) => api.post('/empresa/sedes', datos),
  actualizarSede: (codigo, datos) => api.put('/empresa/sedes/' + codigo, datos),
  documentos: () => api.get('/empresa/documentos'),
  actualizarDocumentos: (datos) => api.put('/empresa/documentos', datos),
  subirMembrete: (parte, archivo) => api.subir('/empresa/documentos/membrete/' + parte, formularioImagen(archivo)),
  quitarMembrete: (parte) => api.delete('/empresa/documentos/membrete/' + parte),
  numeraciones: () => api.get('/empresa/numeraciones'),
  actualizarNumeracion: (codigo, datos) => api.put('/empresa/numeraciones/' + codigo, datos),
  municipios: (buscar) => api.get('/parametros/municipios?buscar=' + encodeURIComponent(buscar)),
}
