// Lista que se ofrece al marcar "Usar factores de precio"
const SUGERIDOS = '2, 3, 4, 5, 7, 8'

// Datos de cobro para el formulario, desde lo guardado (o vacios para un producto nuevo)
export function cobroInicial(medida) {
  if (!medida) {
    return { formaCobro: 'UNIDAD', valorCm2: '', enRollo: false, anchoRollo: '', usaMultiplicadores: false, multiplicadores: SUGERIDOS }
  }
  const lista = medida.multiplicadores || []
  return {
    formaCobro: medida.formaCobro,
    valorCm2: medida.valorCm2 === null ? '' : String(Number(medida.valorCm2)),
    enRollo: medida.anchoRollo !== null,
    anchoRollo: medida.anchoRollo === null ? '' : String(Number(medida.anchoRollo)),
    usaMultiplicadores: lista.length > 0,
    multiplicadores: lista.length > 0 ? lista.map((m) => Number(m)).join(', ') : SUGERIDOS,
  }
}

// "2, 3, x4" pasa a [2, 3, 4]
function leerMultiplicadores(texto) {
  const lista = []
  for (const parte of texto.split(',')) {
    const limpio = parte.trim().replace('x', '').replace(',', '.')
    if (limpio !== '') {
      lista.push(Number(limpio))
    }
  }
  return lista
}

export function cobroAPeticion(datos) {
  return {
    formaCobro: datos.formaCobro,
    valorCm2: datos.valorCm2 === '' ? null : Number(datos.valorCm2),
    anchoRollo: datos.enRollo && datos.anchoRollo !== '' ? Number(datos.anchoRollo) : null,
    multiplicadores: datos.formaCobro === 'AREA' && datos.usaMultiplicadores ? leerMultiplicadores(datos.multiplicadores) : [],
  }
}
