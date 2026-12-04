import { useEffect, useState } from 'react'

// true solo si la espera dura mas de lo indicado: si la respuesta es rapida, no se muestra ningun cargador
export function useTardanza(esperando, milisegundos = 500) {
  const [tarde, setTarde] = useState(false)
  useEffect(() => {
    if (!esperando) {
      return undefined
    }
    const espera = setTimeout(() => setTarde(true), milisegundos)
    return () => {
      clearTimeout(espera)
      setTarde(false)
    }
  }, [esperando, milisegundos])
  return esperando && tarde
}
