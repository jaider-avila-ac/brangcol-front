function dosDigitos(n) {
  return String(n).padStart(2, '0')
}

// Fecha de hoy en el equipo, como 2026-12-03
export function hoy() {
  const d = new Date()
  return d.getFullYear() + '-' + dosDigitos(d.getMonth() + 1) + '-' + dosDigitos(d.getDate())
}

// Mes actual, como 2026-12
export function mesActual() {
  return hoy().substring(0, 7)
}

// Primer y ultimo dia de un mes escrito como 2026-12
export function rangoDelMes(mes) {
  const [anio, numero] = mes.split('-').map(Number)
  return { desde: mes + '-01', hasta: mes + '-' + dosDigitos(new Date(anio, numero, 0).getDate()) }
}
