import { ASTERISCO, B, CAJA_ISOTIPO, LLAVE } from './trazosLogo'

const PARTES = [
  ['morado', B],
  ['azul', LLAVE],
  ['turquesa', ASTERISCO],
]

// Icono de la pestana: el isotipo con los colores de colores.css, para no repetir colores en otro archivo
export function ponerFavicon() {
  const estilos = getComputedStyle(document.documentElement)
  let trazos = ''
  for (const [color, d] of PARTES) {
    trazos += `<path fill="${estilos.getPropertyValue('--color-' + color).trim()}" d="${d}"/>`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${CAJA_ISOTIPO}">${trazos}</svg>`
  let enlace = document.querySelector('link[rel="icon"]')
  if (!enlace) {
    enlace = document.createElement('link')
    enlace.rel = 'icon'
    document.head.appendChild(enlace)
  }
  enlace.type = 'image/svg+xml'
  enlace.href = 'data:image/svg+xml,' + encodeURIComponent(svg)
}
