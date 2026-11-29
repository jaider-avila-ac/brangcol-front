import { useLayoutEffect, useRef } from 'react'

// "150000.5" se ve como "150.000,5"; mientras se escribe se deja la coma final
function formatearEscrito(valor) {
  const texto = valor === null || valor === undefined ? '' : String(valor)
  if (texto === '') {
    return ''
  }
  const [entero, decimal] = texto.split('.')
  const conPuntos = entero.replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return decimal === undefined ? conPuntos : conPuntos + ',' + decimal
}

// Lo escrito ("150.000,5") pasa al numero sin formato ("150000.5"); la coma es el decimal
function leerEscrito(texto, decimales) {
  let limpio = ''
  let conComa = false
  for (const c of texto) {
    if (c >= '0' && c <= '9') {
      limpio += c
    } else if (c === ',' && decimales && !conComa) {
      limpio += '.'
      conComa = true
    }
  }
  // Sin ceros a la izquierda: 0150 pasa a 150, pero 0,5 se deja
  return limpio.replace(/^0+(?=\d)/, '')
}

// Cuantos digitos (y coma) hay antes de una posicion, para dejar el cursor donde estaba
function marcas(texto, hasta) {
  let n = 0
  for (let i = 0; i < hasta; i++) {
    if ((texto[i] >= '0' && texto[i] <= '9') || texto[i] === ',') {
      n++
    }
  }
  return n
}

function posicionDe(texto, cuantas) {
  let n = 0
  for (let i = 0; i < texto.length; i++) {
    if (n === cuantas) {
      return i
    }
    if ((texto[i] >= '0' && texto[i] <= '9') || texto[i] === ',') {
      n++
    }
  }
  return texto.length
}

// Campo de dinero o valor con puntos de miles mientras se escribe. Entrega el numero sin formato en onChange
// (como e.target.value), asi lo valida y guarda el backend. Se usa en lugar de <input type="number">.
export default function CampoDinero({ value, onChange, decimales = true, className = '', ...props }) {
  const campo = useRef(null)
  const cursor = useRef(null)
  const mostrado = formatearEscrito(value)

  useLayoutEffect(() => {
    if (cursor.current !== null && campo.current && document.activeElement === campo.current) {
      const pos = posicionDe(mostrado, cursor.current)
      campo.current.setSelectionRange(pos, pos)
    }
    cursor.current = null
  }, [mostrado])

  function cambiar(e) {
    const escrito = e.target.value
    cursor.current = marcas(escrito, e.target.selectionStart === null ? escrito.length : e.target.selectionStart)
    onChange({ target: { value: leerEscrito(escrito, decimales) } })
  }

  return <input ref={campo} type="text" inputMode={decimales ? 'decimal' : 'numeric'} value={mostrado} onChange={cambiar} className={className} {...props} />
}
