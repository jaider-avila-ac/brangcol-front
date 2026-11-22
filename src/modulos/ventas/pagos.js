let siguienteClave = 1

export function nuevoPago(medio, resto) {
  return { clave: siguienteClave++, medio: medio || '', valor: '', referencia: '', cuenta: '', resto }
}

// El primer pago es en efectivo y completa lo que falta del total
export function pagoInicial(medios) {
  const efectivo = (medios || []).find((m) => m.esEfectivo && m.activo)
  return nuevoPago(efectivo ? efectivo.codigo : '', true)
}
