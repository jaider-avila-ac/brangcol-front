import { ErrorApi, RUTA_API } from './cliente'

// Descarga un archivo del servidor (Excel) con la sesion del usuario y lo guarda con su nombre
export async function descargar(ruta, nombre) {
  let respuesta
  try {
    respuesta = await fetch(RUTA_API + ruta, { credentials: 'include' })
  } catch {
    throw new ErrorApi(0, 'No hay conexión con el servidor', null)
  }
  if (!respuesta.ok) {
    let mensaje = 'No se pudo descargar el archivo'
    try {
      const cuerpo = await respuesta.json()
      mensaje = cuerpo.message || mensaje
    } catch {
      mensaje = 'No se pudo descargar el archivo'
    }
    throw new ErrorApi(respuesta.status, mensaje, respuesta.headers.get('X-Trace-Id'))
  }
  const archivo = await respuesta.blob()
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(archivo)
  enlace.download = nombre
  document.body.appendChild(enlace)
  enlace.click()
  enlace.remove()
  URL.revokeObjectURL(enlace.href)
}
