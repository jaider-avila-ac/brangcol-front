// Mismas reglas que el backend (shared/texto: Textos, Correos, Telefonos, Nombres). El front las aplica al salir
// del campo para que la persona vea como queda; el backend las vuelve a aplicar y es quien decide.

const CONECTORES = ['de', 'del', 'la', 'las', 'los', 'y', 'e']

export function espacios(valor) {
  return (valor || '').trim().replace(/\s+/g, ' ')
}

// Clientes, proveedores, empresa y direcciones
export function mayusculas(valor) {
  return espacios(valor).toLocaleUpperCase('es-CO')
}

// Personas que usan el sistema: Maria de los Angeles Ruiz
export function titulo(valor) {
  const palabras = espacios(valor).toLocaleLowerCase('es-CO').split(' ')
  const resultado = []
  for (let i = 0; i < palabras.length; i++) {
    const p = palabras[i]
    resultado.push(i > 0 && CONECTORES.includes(p) ? p : primeraMayuscula(p))
  }
  return resultado.join(' ')
}

// Productos, categorias, marcas, bodegas y cajas: sin mayusculas intermedias y respetando siglas (PVC, LED)
export function catalogo(valor) {
  const palabras = espacios(valor).split(' ')
  const resultado = []
  for (const p of palabras) {
    resultado.push(mezclada(p) ? p.toLocaleLowerCase('es-CO') : p)
  }
  return primeraMayuscula(resultado.join(' '))
}

// SKU y codigos: mayusculas y sin espacios
export function codigo(valor) {
  return (valor || '').replace(/\s+/g, '').toLocaleUpperCase('es-CO')
}

export function correo(valor) {
  return (valor || '').replace(/\s+/g, '').toLocaleLowerCase('es-CO')
}

// Solo digitos; +57 o 57 delante de un numero colombiano se quita
export function telefono(valor) {
  const limpio = (valor || '').trim()
  if (limpio === '') {
    return ''
  }
  const digitos = limpio.replace(/\D/g, '')
  if (digitos.length === 12 && digitos.startsWith('57')) {
    return digitos.slice(2)
  }
  return limpio.startsWith('+') ? '+' + digitos : digitos
}

export function esCorreo(valor) {
  return valor === '' || (valor.length <= 254 && /^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(valor))
}

export function esTelefono(valor) {
  return valor === '' || /^(3\d{9}|60\d{8})$/.test(valor) || /^\+\d{8,15}$/.test(valor)
}

export function esNombrePersona(valor) {
  return valor === '' || /^\p{L}[\p{L} .'-]*$/u.test(valor)
}

export const MENSAJES = {
  correo: 'El correo no es válido. Ej. nombre@empresa.com',
  telefono: 'Escriba los 10 dígitos (celular 3..., fijo 60...) o +indicativo si es de otro país',
  nombre: 'Solo lleva letras',
}

function mezclada(palabra) {
  let minuscula = false
  let intermedia = false
  for (let i = 0; i < palabra.length; i++) {
    const c = palabra[i]
    if (c !== c.toLocaleUpperCase('es-CO')) {
      minuscula = true
    } else if (i > 0 && c !== c.toLocaleLowerCase('es-CO')) {
      intermedia = true
    }
  }
  return minuscula && intermedia
}

function primeraMayuscula(valor) {
  return valor === '' ? valor : valor.charAt(0).toLocaleUpperCase('es-CO') + valor.slice(1)
}
