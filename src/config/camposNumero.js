// Ceros a la izquierda en campos de numero: al entrar a uno con 0, el 0 queda seleccionado y el primer digito lo reemplaza.
// Se registra una sola vez para toda la aplicacion (campos de cantidad, dias, porcentajes y CampoDinero).
export function sinCerosALaIzquierda() {
  document.addEventListener('focusin', (evento) => {
    const campo = evento.target
    if (!(campo instanceof HTMLInputElement)) {
      return
    }
    const numerico = campo.type === 'number' || campo.inputMode === 'decimal' || campo.inputMode === 'numeric'
    if (numerico && esCero(campo.value)) {
      // Despues del clic (que deja el cursor) y solo si aun no se ha escrito nada
      setTimeout(() => {
        if (document.activeElement === campo && esCero(campo.value)) {
          campo.select()
        }
      }, 0)
    }
  })
  // Los campos type="number" no se pueden seleccionar: al escribir se quitan los ceros a la izquierda (030 pasa a 30).
  // Va en captura para corregir el valor antes de que el formulario lo lea.
  document.addEventListener(
    'input',
    (evento) => {
      const campo = evento.target
      if (campo instanceof HTMLInputElement && campo.type === 'number' && /^0\d/.test(campo.value)) {
        campo.value = campo.value.replace(/^0+(?=\d)/, '')
      }
    },
    true,
  )
}

function esCero(valor) {
  return valor !== '' && Number(valor.replace(/\./g, '').replace(',', '.')) === 0
}
