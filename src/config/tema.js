const CLAVE = 'brangcol-tema'

// Modo claro u oscuro guardado en este navegador; claro por defecto
export function temaGuardado() {
  try {
    return localStorage.getItem(CLAVE) === 'oscuro' ? 'oscuro' : 'claro'
  } catch {
    return 'claro'
  }
}

// Los colores de cada modo estan en colores.css; aqui solo se marca cual se usa
export function aplicarTema(modo) {
  document.documentElement.dataset.tema = modo
  try {
    localStorage.setItem(CLAVE, modo)
  } catch {
    return
  }
}
