// Lista que se ofrece al marcar "Usar factores de precio"
const SUGERIDOS = '2, 3, 4, 5, 7, 8'

// Datos de cobro para el formulario, desde lo guardado (o vacios para un producto nuevo)
export function cobroInicial(medida) {
  if (!medida) {
    return { formaCobro: 'UNIDAD', valorCm2: '', valorCm2Minimo: '', anchoFijo: '', usaFactores: false, factoresPrecio: SUGERIDOS }
  }
  const lista = medida.factoresPrecio || []
  return {
    formaCobro: medida.formaCobro,
    valorCm2: medida.valorCm2 === null ? '' : String(Number(medida.valorCm2)),
    valorCm2Minimo: medida.valorCm2Minimo === null || medida.valorCm2Minimo === undefined ? '' : String(Number(medida.valorCm2Minimo)),
    anchoFijo: medida.anchoFijo === null ? '' : String(Number(medida.anchoFijo)),
    usaFactores: lista.length > 0,
    factoresPrecio: lista.length > 0 ? lista.map((m) => Number(m)).join(', ') : SUGERIDOS,
  }
}

// "2, 3, x4" pasa a [2, 3, 4]
function leerFactores(texto) {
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
    valorCm2Minimo: datos.formaCobro === 'AREA' && datos.valorCm2Minimo !== '' ? Number(datos.valorCm2Minimo) : null,
    anchoFijo: datos.formaCobro === 'AREA' && datos.anchoFijo !== '' ? Number(datos.anchoFijo) : null,
    factoresPrecio: datos.formaCobro === 'AREA' && datos.usaFactores ? leerFactores(datos.factoresPrecio) : [],
  }
}
